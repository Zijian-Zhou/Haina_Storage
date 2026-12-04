// HNS desktop extras: custom context menu, settings center (account, storage,
// user meta), toasts and node probing. Loaded after show_disk_inf.js and only
// calls into the existing file operations; it never talks to the nodes for
// writes except through those functions.

/* ------------------------------------------------------------------ utils */
function hns_esc(text){
    return String(text).replace(/[&<>"']/g, function (c){
        return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c];
    });
}
function hns_find(id){
    if(struction == null) return null;
    id = parseInt(id);
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].id == id) return struction.fs[i];
    }
    return null;
}
function hns_path(id){
    return get_grandpas(id).map(function (d){ return d.name; }).join(" / ");
}
function hns_busy(){
    let loader = document.getElementById("loader");
    return loader != null && loader.style.visibility == "visible";
}
function hns_refresh_view(){
    let icon = document.getElementById("icon-mode");
    if(icon == null) return;
    if(icon.className == "show-type selected") build_files_view();
    else listview();
}
function hns_copy(text, label){
    let done = function (){ hns_toast((label || _t("内容")) + _t("已复制到剪贴板"), "ok"); };
    if(navigator.clipboard && window.isSecureContext){
        navigator.clipboard.writeText(text).then(done, function (){ hns_copy_fallback(text); done(); });
    }else{
        hns_copy_fallback(text);
        done();
    }
}
// Plain http pages have no async clipboard API.
function hns_copy_fallback(text){
    let ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand("copy"); }catch(e){}
    ta.remove();
}

/* ----------------------------------------------------------------- toasts */
function hns_toast(message, type){
    let host = document.getElementById("hns-toasts");
    if(host == null){
        host = create_div("hns-toasts", "hns-toasts");
        document.body.appendChild(host);
    }
    let icon = {ok: "fa-check-circle", err: "fa-exclamation-circle", info: "fa-info-circle"}[type || "info"];
    let toast = create_div("", "hns-toast " + (type || "info"));
    toast.innerHTML = "<i class=\"fa " + icon + "\" aria-hidden=\"true\"></i><span></span>";
    toast.querySelector("span").innerText = message;
    host.appendChild(toast);
    setTimeout(function (){
        toast.classList.add("leave");
        setTimeout(function (){ toast.remove(); }, 300);
    }, 2600);
}

/* ------------------------------------------------------------------ modal */
// A modal of our own, so it never interferes with the shared #dialog that
// the rest of the app uses for messages and search.
function hns_modal(id, title, icon, extraClass){
    let old = document.getElementById(id);
    if(old) old.remove();
    let outer = create_div(id, "hns-modal " + (extraClass || ""));
    let box = create_div("", "hns-modal-box");
    let head = create_div("", "hns-modal-head");
    head.innerHTML = "<span class=\"hns-modal-title\"><i class=\"fa " + icon + "\" aria-hidden=\"true\"></i><span></span></span>"
        + "<button type=\"button\" class=\"hns-icon-btn\" title=\"" + hns_esc(_t("关闭 (Esc)")) + "\"><i class=\"fa fa-times\" aria-hidden=\"true\"></i></button>";
    head.querySelector(".hns-modal-title span").innerText = title;
    head.querySelector("button").addEventListener("click", function (){ hns_close_modal(outer); });
    let body = create_div("", "hns-modal-body");
    box.appendChild(head);
    box.appendChild(body);
    outer.appendChild(box);
    outer.addEventListener("mousedown", function (e){ if(e.target === outer) hns_close_modal(outer); });
    document.body.appendChild(outer);
    return {outer: outer, body: body, box: box};
}
function hns_close_modal(outer){
    if(!outer) return;
    outer.classList.add("leave");
    setTimeout(function (){ outer.remove(); }, 180);
}
function hns_confirm(title, message, okText, danger){
    return new Promise(function (resolve){
        let m = hns_modal("hns-confirm", title, danger ? "fa-exclamation-triangle" : "fa-question-circle", "small");
        let p = document.createElement("p");
        p.className = "hns-confirm-text";
        p.innerText = message;
        m.body.appendChild(p);
        let row = create_div("", "hns-actions");
        let cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "hns-btn";
        cancel.innerText = _t("取消");
        let ok = document.createElement("button");
        ok.type = "button";
        ok.className = "hns-btn " + (danger ? "danger" : "primary");
        ok.innerText = okText || _t("确认");
        row.appendChild(cancel);
        row.appendChild(ok);
        m.body.appendChild(row);
        let settle = function (v){ hns_close_modal(m.outer); resolve(v); };
        cancel.addEventListener("click", function (){ settle(false); });
        ok.addEventListener("click", function (){ settle(true); });
        m.outer.querySelector(".hns-modal-head button").addEventListener("click", function (){ resolve(false); });
        ok.focus();
    });
}

/* ----------------------------------------------------------- context menu */
var hns_menu = null;
function hns_close_menu(){
    if(hns_menu){ hns_menu.remove(); hns_menu = null; }
    document.querySelectorAll(".ctx-target").forEach(function (el){ el.classList.remove("ctx-target"); });
}
function hns_open_menu(x, y, items){
    hns_close_menu();
    let menu = create_div("hns-menu", "hns-menu");
    items.forEach(function (it){
        if(it === "-"){
            menu.appendChild(create_div("", "hns-menu-sep"));
            return;
        }
        if(it.header){
            let h = create_div("", "hns-menu-header");
            h.innerText = it.header;
            menu.appendChild(h);
            return;
        }
        let row = create_div("", "hns-menu-item" + (it.danger ? " danger" : "") + (it.disabled ? " disabled" : ""));
        row.innerHTML = "<i class=\"fa " + it.icon + "\" aria-hidden=\"true\"></i><span></span>" + (it.hint ? "<kbd></kbd>" : "");
        row.querySelector("span").innerText = it.label;
        if(it.hint) row.querySelector("kbd").innerText = it.hint;
        if(!it.disabled){
            row.addEventListener("click", function (e){
                e.stopPropagation();
                hns_close_menu();
                it.action();
            });
        }
        menu.appendChild(row);
    });
    document.body.appendChild(menu);
    // Keep the menu inside the viewport.
    let r = menu.getBoundingClientRect();
    let left = Math.min(x, window.innerWidth - r.width - 8);
    let top = Math.min(y, window.innerHeight - r.height - 8);
    menu.style.left = Math.max(8, left) + "px";
    menu.style.top = Math.max(8, top) + "px";
    hns_menu = menu;
}
function hns_menu_for_file(item){
    return [
        {header: item.name},
        {icon: "fa-download", label: _t("下载"), hint: _t("双击"), action: function (){ file_download(item); }},
        {icon: "fa-pencil", label: _t("重命名"), action: function (){ ready_rename(item.id); }},
        {icon: "fa-clone", label: _t("复制 SM3 指纹"), action: function (){ hns_copy(item.hash || "", _t("SM3 指纹")); }},
        {icon: "fa-info-circle", label: _t("属性"), action: function (){ hns_properties(item); }},
        "-",
        {icon: "fa-trash-o", label: _t("删除"), danger: true, action: function (){
            hns_confirm(_t("删除文件"), _t("确定删除「") + item.name + _t("」？\n其所有数据块将从存储节点上移除，无法恢复。"), _t("删除"), true).then(function (ok){
                if(ok) ready_del_file(item.id);
            });
        }}
    ];
}
function hns_menu_for_folder(item){
    let count = struction.fs.filter(function (f){ return f.father == item.id; }).length;
    return [
        {header: item.name},
        {icon: "fa-folder-open-o", label: _t("打开"), hint: _t("单击"), action: function (){ open_folder(item.id); }},
        {icon: "fa-pencil", label: _t("重命名"), action: function (){ ready_rename(item.id); }},
        {icon: "fa-info-circle", label: _t("属性"), action: function (){ hns_properties(item); }},
        "-",
        {icon: "fa-trash-o", label: _t("删除"), danger: true, action: function (){
            let msg = _t("确定删除文件夹「") + item.name + _t("」？") + (count ? _t("\n其中的 ") + count + _t(" 项内容会一并删除，无法恢复。") : "");
            hns_confirm(_t("删除文件夹"), msg, _t("删除"), true).then(function (ok){
                if(ok) delete_folder(item.id);
            });
        }}
    ];
}
function hns_menu_for_blank(){
    let inList = document.getElementById("list-mode").className.indexOf("selected") !== -1;
    let items = [
        {icon: "fa-cloud-upload", label: _t("上传文件"), action: function (){
            document.getElementById("create-new-mask").style.visibility = "visible";
        }},
        {icon: "fa-folder-o", label: _t("新建文件夹"), action: function (){
            document.getElementById("create-new-folder-box").style.visibility = "visible";
            let input = document.getElementById("folder-name-in");
            input.value = "";
            input.setAttribute("placeholder", _t("请输入文件夹名"));
            input.focus();
        }},
        "-",
        {icon: inList ? "fa-th-large" : "fa-list", label: inList ? _t("切换为图标视图") : _t("切换为列表视图"), action: switch_icon},
        {icon: "fa-refresh", label: _t("刷新"), action: function (){ hns_refresh_view(); redraw_chart(); }}
    ];
    if(guider.cur != 0){
        let cur = hns_find(guider.cur);
        items.push({icon: "fa-level-up", label: _t("返回上一级"), action: function (){ open_folder(cur ? cur.father : 0); }});
    }
    items.push("-");
    items.push({icon: "fa-search", label: _t("搜索"), action: search_box});
    items.push({icon: "fa-cog", label: _t("设置中心"), action: function (){ hns_settings("account"); }});
    return items;
}
document.addEventListener("contextmenu", function (e){
    if(document.getElementById("desktop") == null) return;   // login page: native menu
    let el = e.target;
    if(el.closest("input, textarea, .hns-json, .inf-box")) return;   // keep copy/paste there
    if(el.closest(".hns-modal, .dialog, .adder, .create-new-mask, .loader")){ e.preventDefault(); return; }
    e.preventDefault();
    if(hns_busy()) return;
    let node = el.closest("[id^='item-']");
    let item = node ? hns_find(node.id.substring(5)) : null;
    if(item){
        node.classList.add("ctx-target");
        hns_open_menu(e.clientX, e.clientY, item.type == "D" ? hns_menu_for_folder(item) : hns_menu_for_file(item));
    }else{
        hns_open_menu(e.clientX, e.clientY, hns_menu_for_blank());
    }
});
document.addEventListener("mousedown", function (e){
    if(hns_menu && !hns_menu.contains(e.target)) hns_close_menu();
});
window.addEventListener("blur", hns_close_menu);
window.addEventListener("resize", hns_close_menu);
document.addEventListener("scroll", hns_close_menu, true);
document.addEventListener("keydown", function (e){
    if(e.key !== "Escape") return;
    if(hns_menu){ hns_close_menu(); return; }
    let modals = document.querySelectorAll(".hns-modal:not(.leave)");
    if(modals.length) hns_close_modal(modals[modals.length - 1]);
});

/* -------------------------------------------------------------- properties */
function hns_kv(rows){
    let dl = document.createElement("dl");
    dl.className = "hns-kv";
    rows.forEach(function (r){
        if(r[1] === undefined || r[1] === null || r[1] === "") return;
        let dt = document.createElement("dt");
        dt.innerText = r[0];
        let dd = document.createElement("dd");
        if(r[2] === "mono") dd.className = "mono";
        dd.innerText = r[1];
        if(r[3]){
            let b = document.createElement("button");
            b.type = "button";
            b.className = "hns-icon-btn sm";
            b.title = _t("复制");
            b.innerHTML = "<i class=\"fa fa-clone\" aria-hidden=\"true\"></i>";
            b.addEventListener("click", function (){ hns_copy(r[1], r[0]); });
            dd.appendChild(b);
        }
        dl.appendChild(dt);
        dl.appendChild(dd);
    });
    return dl;
}
function hns_properties(item){
    let isDir = item.type == "D";
    let m = hns_modal("hns-props", isDir ? _t("文件夹属性") : _t("文件属性"), isDir ? "fa-folder-open" : "fa-file-text", "small");
    let head = create_div("", "hns-props-head");
    head.innerHTML = "<i class=\"fa " + (isDir ? "fa-folder-open" : "fa-file-text") + "\" aria-hidden=\"true\"></i><div><b></b><small></small></div>";
    head.querySelector("b").innerText = item.name;
    head.querySelector("small").innerText = "/" + hns_path(item.father).replace(/^根目录/, "").replace(/^ \/ /, "");
    m.body.appendChild(head);
    let rows = [
        [_t("类型"), isDir ? _t("文件夹") : _t("加密文件 (SM4-CTR)")],
        [_t("大小"), convert_unit(item.size) + _t("（") + item.size.toLocaleString() + _t(" 字节）")],
        [_t("修改时间"), item.last_date],
        [_t("对象 ID"), String(item.id), "mono"]
    ];
    if(isDir){
        let kids = struction.fs.filter(function (f){ return f.father == item.id; });
        rows.push([_t("包含"), kids.filter(function (f){ return f.type == "D"; }).length + _t(" 个文件夹，") + kids.filter(function (f){ return f.type == "F"; }).length + _t(" 个文件")]);
    }else{
        rows.push([_t("SM3 指纹"), item.hash, "mono", true]);
        rows.push([_t("首数据块"), item.first, "mono", true]);
        rows.push([_t("首块所在节点"), item.header_loc, "mono"]);
    }
    m.body.appendChild(hns_kv(rows));
}

/* ---------------------------------------------------------------- settings */
var hns_settings_tab = "account";
function hns_settings(tab){
    hns_close_menu();
    hns_settings_tab = tab || hns_settings_tab;
    let m = hns_modal("hns-settings", _t("设置中心"), "fa-cog", "wide");
    let layout = create_div("", "hns-settings");
    let nav = create_div("", "hns-tabs");
    let pane = create_div("hns-pane", "hns-pane style-1");
    [["account", "fa-user-circle-o", _t("用户管理")], ["storage", "fa-server", _t("存储管理")], ["meta", "fa-code", "User Meta"]].forEach(function (t){
        let b = document.createElement("button");
        b.type = "button";
        b.className = "hns-tab" + (t[0] == hns_settings_tab ? " active" : "");
        b.dataset.tab = t[0];
        b.innerHTML = "<i class=\"fa " + t[1] + "\" aria-hidden=\"true\"></i><span>" + t[2] + "</span>";
        b.addEventListener("click", function (){
            nav.querySelectorAll(".hns-tab").forEach(function (x){ x.classList.toggle("active", x === b); });
            hns_settings_tab = t[0];
            hns_render_tab(pane);
        });
        nav.appendChild(b);
    });
    layout.appendChild(nav);
    layout.appendChild(pane);
    m.body.appendChild(layout);
    hns_render_tab(pane);
}
function hns_render_tab(pane){
    pane.innerHTML = "";
    pane.scrollTop = 0;
    if(hns_settings_tab == "account") hns_tab_account(pane);
    else if(hns_settings_tab == "storage") hns_tab_storage(pane);
    else hns_tab_meta(pane);
}
function hns_section(pane, title, desc){
    let s = create_div("", "hns-section");
    let h = document.createElement("h3");
    h.innerText = title;
    s.appendChild(h);
    if(desc){
        let p = document.createElement("p");
        p.className = "hns-desc";
        p.innerText = desc;
        s.appendChild(p);
    }
    pane.appendChild(s);
    return s;
}
function hns_stats(){
    let files = 0, dirs = 0;
    struction.fs.forEach(function (f){
        if(f.type == "F") files++;
        else if(f.id != 0) dirs++;
    });
    return {files: files, dirs: dirs, size: struction.size};
}
function hns_tiles(parent, tiles){
    let row = create_div("", "hns-tiles");
    tiles.forEach(function (t){
        let d = create_div(t[3] || "", "hns-tile");
        d.innerHTML = "<i class=\"fa " + t[0] + "\" aria-hidden=\"true\"></i><b></b><span></span>";
        d.querySelector("b").innerText = t[1];
        d.querySelector("span").innerText = t[2];
        row.appendChild(d);
    });
    parent.appendChild(row);
    return row;
}

/* account tab */
function hns_tab_account(pane){
    let st = hns_stats();
    let card = create_div("", "hns-user-card");
    card.innerHTML = "<div class=\"hns-avatar\"></div><div class=\"hns-user-main\"><b></b><small></small></div>";
    card.querySelector("small").innerText = _t("已登录 · 数据仅在本地浏览器中解密");
    card.querySelector(".hns-avatar").innerText = (struction.username || "?").substring(0, 1).toUpperCase();
    card.querySelector("b").innerText = struction.username;
    let out = document.createElement("button");
    out.type = "button";
    out.className = "hns-btn danger";
    out.innerHTML = "<i class=\"fa fa-sign-out\" aria-hidden=\"true\"></i>" + i18n_span("退出登录");
    out.addEventListener("click", function (){
        hns_confirm(_t("退出登录"), _t("确定退出系统？本地缓存的解密数据将被清除。"), _t("退出"), true).then(function (ok){
            if(ok) location.reload();
        });
    });
    card.appendChild(out);
    pane.appendChild(card);

    hns_tiles(pane, [
        ["fa-file-text-o", String(st.files), _t("文件")],
        ["fa-folder-o", String(st.dirs), _t("文件夹")],
        ["fa-database", convert_unit(st.size), _t("已用容量")]
    ]);

    let s = hns_section(pane, _t("账户标识"), _t("用户名的 SM3 即用户 Meta 数据链的入口块，存储节点只能看到这个哈希。"));
    let kv = hns_kv([
        [_t("用户名"), struction.username],
        [_t("Meta 入口块"), sm3(struction.username), "mono", true],
        [_t("Meta 所在节点"), _t("查询中…"), "mono"]
    ]);
    s.appendChild(kv);
    let locCell = kv.querySelectorAll("dd")[2];
    $.ajax({
        url: "/checkblock/",
        type: "POST",
        data: {
            "data": JSON.stringify({"block": sm3(struction.username), "code": 1}),
            "csrfmiddlewaretoken": document.getElementsByName("csrfmiddlewaretoken")[0].value,
        },
        success: function (res){
            res = JSON.parse(res);
            locCell.innerText = res.code == 1 ? res.loc : _t("未找到");
        },
        error: function (){ locCell.innerText = _t("查询失败"); }
    });

    s = hns_section(pane, _t("修改密码"), _t("密码派生出用户 Meta 的加密掩码。修改后会用新密码重新加密并上传 Meta，旧的 Meta 数据块会被删除。过程中请勿刷新或关闭页面。"));
    let form = create_div("", "hns-form");
    [["hns-old-pwd", _t("当前密码")], ["hns-new-pwd", _t("新密码（至少 8 位）")], ["hns-new-pwd2", _t("确认新密码")]].forEach(function (f){
        let label = document.createElement("label");
        label.className = "hns-input";
        label.innerHTML = "<span></span><input type=\"password\" autocomplete=\"new-password\">";
        label.querySelector("span").innerText = f[1];
        label.querySelector("input").id = f[0];
        form.appendChild(label);
    });
    let err = create_div("hns-pwd-err", "hns-form-err");
    form.appendChild(err);
    let row = create_div("", "hns-actions");
    let save = document.createElement("button");
    save.type = "button";
    save.className = "hns-btn primary";
    save.innerHTML = "<i class=\"fa fa-key\" aria-hidden=\"true\"></i>" + i18n_span("更新密码");
    save.addEventListener("click", hns_change_password);
    row.appendChild(save);
    form.appendChild(row);
    s.appendChild(form);
}
function hns_change_password(){
    let oldPwd = document.getElementById("hns-old-pwd").value;
    let newPwd = document.getElementById("hns-new-pwd").value;
    let newPwd2 = document.getElementById("hns-new-pwd2").value;
    let err = document.getElementById("hns-pwd-err");
    err.innerText = "";
    if(sm3(oldPwd) !== user_mask){ err.innerText = _t("当前密码不正确"); return; }
    if(newPwd.length < 8){ err.innerText = _t("新密码至少需要 8 位字符"); return; }
    if(newPwd !== newPwd2){ err.innerText = _t("两次输入的新密码不一致"); return; }
    if(newPwd === oldPwd){ err.innerText = _t("新密码不能与当前密码相同"); return; }
    if(hns_busy()){ err.innerText = _t("有任务正在进行，请稍后再试"); return; }
    hns_confirm(_t("修改密码"), _t("将使用新密码重新加密并上传用户 Meta。\n完成前请勿刷新或关闭页面，确定继续？"), _t("开始更新")).then(function (ok){
        if(!ok) return;
        let oldMask = user_mask;
        let header = sm3(struction.username);
        document.getElementById("loader").style.visibility = "visible";
        document.getElementById("loader-inf").innerText = _t("正在使用新密码重新加密用户 Meta... ...");
        add_runinf(_t("开始修改密码，重新加密用户 Meta"));
        $.ajax({
            url: "/checkblock/",
            type: "POST",
            data: {
                "data": JSON.stringify({"block": header, "code": 1}),
                "csrfmiddlewaretoken": document.getElementsByName("csrfmiddlewaretoken")[0].value,
            },
            success: function (res){
                res = JSON.parse(res);
                if(res.code != 1){
                    document.getElementById("loader").style.visibility = "hidden";
                    set_messs_box(_t("错误"), _t("用户Meta不存在!更新失败!"));
                    return;
                }
                // The old chain is fetched and deleted with the old mask; the
                // new mask takes over only once those blocks are gone, right
                // before the meta is re-encrypted (see traver_remove).
                pending_user_mask = sm3(newPwd);
                on_meta_saved = function (){
                    add_runinf(_t("密码修改完成，用户 Meta 已使用新密码重新加密"));
                    hns_toast(_t("密码已更新，下次请使用新密码登录"), "ok");
                    if(document.getElementById("hns-settings")) hns_settings("account");
                };
                dire_times[header] = 0;
                get_chain(header, res.loc, oldMask, "download");
            },
            error: function (){
                document.getElementById("loader").style.visibility = "hidden";
                set_messs_box(_t("错误"), _t("无法连接存储网络，密码未修改。"));
            }
        });
    });
}

/* storage tab */
function hns_ping(node){
    let ctrl = new AbortController();
    let timer = setTimeout(function (){ ctrl.abort(); }, 3000);
    let t0 = performance.now();
    return fetch("http://" + node + "/nodes/", {cache: "no-store", signal: ctrl.signal})
        .then(function (r){ clearTimeout(timer); return r.ok ? Math.round(performance.now() - t0) : -1; })
        .catch(function (){ clearTimeout(timer); return -1; });
}
function hns_local_cache(){
    let list = [];
    let walk = function (dir){
        let names;
        try{ names = Module.FS.readdir(dir); }catch(e){ return; }
        names.forEach(function (n){
            if(n == "." || n == "..") return;
            let p = (dir == "/" ? "" : dir) + "/" + n;
            let st;
            try{ st = Module.FS.stat(p); }catch(e){ return; }
            if(Module.FS.isDir(st.mode)){
                if(dir == "/" && ["dev", "proc", "tmp", "home"].indexOf(n) !== -1) return;
                walk(p);
            }else if(Module.FS.isFile(st.mode)){
                list.push({path: p, size: st.size});
            }
        });
    };
    walk("/");
    return list;
}
function hns_tab_storage(pane){
    let st = hns_stats();
    let names = Object.keys(stored).map(function (k){ return stored[k].name; });
    let tiles = hns_tiles(pane, [
        ["fa-server", String(names.length), _t("存储节点"), ""],
        ["fa-heartbeat", "…", _t("在线节点"), "hns-online-tile"],
        ["fa-database", convert_unit(st.size), _t("已用容量"), ""],
        ["fa-file-text-o", String(st.files), _t("加密文件"), ""]
    ]);

    let s = hns_section(pane, _t("存储节点"), _t("文件被切分为数据块后分散存放在以下节点。延迟为浏览器直连各节点的往返时间。"));
    let refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "hns-btn sm hns-section-btn";
    refresh.innerHTML = "<i class=\"fa fa-refresh\" aria-hidden=\"true\"></i>" + i18n_span("重新检测");
    refresh.addEventListener("click", function (){ hns_render_tab(document.getElementById("hns-pane")); });
    s.appendChild(refresh);

    let heads = {};
    struction.fs.forEach(function (f){ if(f.type == "F" && f.header_loc) heads[f.header_loc] = (heads[f.header_loc] || 0) + 1; });
    let table = document.createElement("table");
    table.className = "hns-table";
    table.innerHTML = "<thead><tr><th>" + _t("节点") + "</th><th>" + _t("状态") + "</th><th>" + _t("延迟") + "</th><th>" + _t("首块文件数") + "</th></tr></thead><tbody></tbody>";
    let tbody = table.querySelector("tbody");
    let online = 0, done = 0;
    names.forEach(function (n){
        let tr = document.createElement("tr");
        tr.innerHTML = "<td class=\"mono\"></td><td><span class=\"hns-state wait\"><span class=\"dot\"></span>" + _t("检测中") + "</span></td><td class=\"mono\">—</td><td class=\"mono\"></td>";
        tr.children[0].innerText = n;
        if(n == location.host){
            let tag = document.createElement("em");
            tag.className = "hns-tag";
            tag.innerText = _t("当前");
            tr.children[0].appendChild(tag);
        }
        tr.children[3].innerText = String(heads[n] || 0);
        tbody.appendChild(tr);
        hns_ping(n).then(function (ms){
            let ok = ms >= 0;
            if(ok) online++;
            done++;
            tr.children[1].innerHTML = ok ? "<span class=\"hns-state on\"><span class=\"dot on\"></span>" + _t("在线") + "</span>"
                                          : "<span class=\"hns-state off\"><span class=\"dot off\"></span>" + _t("离线") + "</span>";
            tr.children[2].innerText = ok ? ms + " ms" : _t("超时");
            if(done == names.length){
                let tile = document.getElementById("hns-online-tile");
                if(tile){
                    tile.querySelector("b").innerText = online + " / " + names.length;
                    tile.classList.toggle("warn", online < names.length);
                }
            }
        });
    });
    s.appendChild(table);

    s = hns_section(pane, _t("本地缓存"), _t("加密、分块和下载过程中产生的临时文件，保存在浏览器内存里，刷新页面后也会清空。"));
    let cache = hns_local_cache();
    let total = cache.reduce(function (a, f){ return a + f.size; }, 0);
    let line = create_div("", "hns-cache-line");
    line.innerHTML = "<i class=\"fa fa-hdd-o\" aria-hidden=\"true\"></i><span></span>";
    line.querySelector("span").innerText = cache.length + _t(" 个临时文件，共 ") + convert_unit(total);
    let clear = document.createElement("button");
    clear.type = "button";
    clear.className = "hns-btn sm";
    clear.innerHTML = "<i class=\"fa fa-eraser\" aria-hidden=\"true\"></i>" + i18n_span("清理缓存");
    clear.disabled = cache.length == 0;
    clear.addEventListener("click", function (){
        if(hns_busy()){ hns_toast(_t("有任务正在进行，请稍后再清理"), "err"); return; }
        let n = 0;
        hns_local_cache().forEach(function (f){
            try{ Module.FS.unlink(f.path); n++; }catch(e){}
        });
        add_runinf(_t("已清理本地缓存 ") + n + _t(" 个文件"));
        hns_toast(_t("已清理 ") + n + _t(" 个临时文件"), "ok");
        hns_render_tab(document.getElementById("hns-pane"));
    });
    line.appendChild(clear);
    s.appendChild(line);
}

/* user meta tab */
var hns_show_secrets = false;
function hns_meta_text(){
    return JSON.stringify(struction, function (k, v){
        if(!hns_show_secrets && k === "mask" && typeof v === "string") return _t("•••• 已隐藏 (") + v.length + _t(" 位) ••••");
        return v;
    }, 2);
}
function hns_highlight(json){
    return hns_esc(json).replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?|\b(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b|\b(true|false|null)\b/gi,
        function (m, str, colon, num, lit){
            if(str) return colon ? "<span class=\"j-key\">" + str + "</span>" + colon : "<span class=\"j-str\">" + str + "</span>";
            if(num) return "<span class=\"j-num\">" + num + "</span>";
            return "<span class=\"j-lit\">" + lit + "</span>";
        });
}
function hns_tab_meta(pane){
    let raw = JSON.stringify(struction);
    hns_tiles(pane, [
        ["fa-sitemap", String(struction.fs.length), _t("条目")],
        ["fa-hashtag", String(struction.cnt), _t("ID 计数")],
        ["fa-file-code-o", convert_unit(new TextEncoder().encode(raw).length), _t("Meta 大小")]
    ]);
    let s = hns_section(pane, "User Meta", _t("登录后在本地解密得到的目录结构与文件索引。mask 是解开文件数据链所需的掩码，默认隐藏。"));
    let bar = create_div("", "hns-toolbar");
    let toggle = document.createElement("label");
    toggle.className = "hns-switch";
    toggle.innerHTML = "<input type=\"checkbox\"><span></span>" + hns_esc(_t("显示 mask"));
    toggle.querySelector("input").checked = hns_show_secrets;
    let pre = document.createElement("pre");
    pre.className = "hns-json style-1";
    let paint = function (){ pre.innerHTML = hns_highlight(hns_meta_text()); };
    toggle.querySelector("input").addEventListener("change", function (e){ hns_show_secrets = e.target.checked; paint(); });
    bar.appendChild(toggle);
    let copy = document.createElement("button");
    copy.type = "button";
    copy.className = "hns-btn sm";
    copy.innerHTML = "<i class=\"fa fa-clone\" aria-hidden=\"true\"></i>" + i18n_span("复制");
    copy.addEventListener("click", function (){ hns_copy(hns_meta_text(), "User Meta"); });
    bar.appendChild(copy);
    let dl = document.createElement("button");
    dl.type = "button";
    dl.className = "hns-btn sm";
    dl.innerHTML = "<i class=\"fa fa-download\" aria-hidden=\"true\"></i>" + i18n_span("导出 JSON");
    dl.addEventListener("click", function (){
        let a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([hns_meta_text()], {type: "application/json"}));
        a.download = "user_meta_" + struction.username + ".json";
        a.click();
        setTimeout(function (){ URL.revokeObjectURL(a.href); }, 1000);
    });
    bar.appendChild(dl);
    s.appendChild(bar);
    paint();
    s.appendChild(pre);
}

/* ------------------------------------------------- language and theme */
function open_lang_menu(btn){
    let r = btn.getBoundingClientRect();
    hns_open_menu(r.right - 180, r.bottom + 8, [
        {icon: HNS_LANG === "en" ? "fa-check" : "fa-fw", label: "English", action: function (){ set_lang("en"); }},
        {icon: HNS_LANG === "zh" ? "fa-check" : "fa-fw", label: "中文", action: function (){ set_lang("zh"); }}
    ]);
}
// Redraw everything that is rendered from code rather than tagged with data-i18n.
i18n_hooks.push(function (){
    hns_close_menu();
    if(typeof node_status_nums !== "undefined" && node_status_nums !== null) set_node_status(node_status_nums);
    if(document.getElementById("desktop") && struction){
        hns_refresh_view();
        redraw_chart();
        redraw_bars(guider.cur);
        update_file_count();
    }
    if(document.getElementById("hns-settings")) hns_settings();
});
theme_hooks.push(function (){
    if(document.getElementById("desktop") && struction && capacity_chart) redraw_chart();
});
