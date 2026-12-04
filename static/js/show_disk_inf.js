var struction = null;
var guider = {cur: null, super: null};
var capacity_chart = null;
var file_container = document.getElementById("files-list");
var dropzone = document.getElementById('up-area');
var getin_list = [];
var trans_list = new DataTransfer();
var ren_obj = 0;
// Categorical slots validated against the panel surface (#0a1224) for
// lightness, chroma, CVD and normal-vision separation of adjacent slices.
// Past 7 items the smallest fold into a neutral "其他" slice.
var CAPACITY_COLORS = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef"];
var CAPACITY_OTHER = "#5b6785";
// Light-surface steps of the same seven hues (validated on #ffffff; four sit
// under 3:1 contrast, so the legend and tooltips always name every slice).
var CAPACITY_COLORS_LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2"];
var CAPACITY_OTHER_LIGHT = "#a3acbf";
function css_var(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
// Point the chart's text, gaps and palette at the active theme.
function theme_chart(){
    let light = HNS_THEME === "light";
    capacity_option.color = light ? CAPACITY_COLORS_LIGHT : CAPACITY_COLORS;
    capacity_option.title.textStyle.color = css_var("--text");
    capacity_option.title.subtextStyle.color = css_var("--text-3");
    capacity_option.legend.textStyle.color = css_var("--text-2");
    capacity_option.legend.pageTextStyle.color = css_var("--text-2");
    capacity_option.legend.pageIconColor = css_var("--cyan");
    capacity_option.tooltip.backgroundColor = css_var("--panel-solid");
    capacity_option.tooltip.borderColor = css_var("--line-hi");
    capacity_option.tooltip.textStyle.color = css_var("--text");
    capacity_option.graphic[0].style.fill = css_var("--text");
    capacity_option.graphic[1].style.fill = css_var("--text-3");
    capacity_option.series[0].itemStyle.borderColor = css_var("--panel-solid");
}
var capacity_option = {
  color: CAPACITY_COLORS,
  title: {
    text: _t('容量分布'),
    subtext: _t('当前文件夹'),
    left: 16,
    top: 14,
    textStyle: { color: "#e3ecff", fontSize: 13, fontWeight: 600, fontFamily: "Segoe UI, Microsoft YaHei, sans-serif" },
    subtextStyle: { color: "#5d6b8f", fontSize: 11, fontFamily: "Consolas, monospace" }
  },
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(7,13,28,0.95)',
    borderColor: 'rgba(86,200,255,0.42)',
    textStyle: { color: '#e3ecff', fontSize: 12 },
    formatter: function (p) { return p.marker + p.name + '<br/>' + convert_unit(p.value) + ' · ' + p.percent + '%'; }
  },
  legend: {
    type: 'scroll',
    bottom: 10,
    left: 'center',
    itemWidth: 10,
    itemHeight: 10,
    icon: 'roundRect',
    textStyle: { color: '#93a3c8', fontSize: 11 },
    pageTextStyle: { color: '#93a3c8' },
    pageIconColor: '#2ee6ff',
    pageIconInactiveColor: '#5d6b8f'
  },
  graphic: [{
    type: 'text', left: 'center', top: '44%',
    style: { text: '', fill: '#e3ecff', font: '600 18px Consolas, monospace', textAlign: 'center' }
  }, {
    type: 'text', left: 'center', top: '53%',
    style: { text: _t('已用容量'), fill: '#5d6b8f', font: '11px Microsoft YaHei, sans-serif', textAlign: 'center' }
  }],
  series: [
    {
      type: 'pie',
      radius: ['52%', '70%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      label: { show: false },
      labelLine: { show: false },
      itemStyle: { borderColor: '#0a1224', borderWidth: 2, borderRadius: 4 },
      emphasis: { scale: true, scaleSize: 5 },
      data: []
    }
  ]
};
function remove_div(idn){
    var tar = document.getElementById(idn);
    tar.remove();
}
function init_top_left(){
    let outer = create_div("", "left");
    outer.innerHTML = "<div class=\"brand\"><div class=\"brand-mark\"><i class=\"fa fa-cube\" aria-hidden=\"true\"></i></div>"
        + "<div class=\"brand-text\"><span class=\"brand-cn\">" + i18n_span("海纳存储") + "</span><span class=\"brand-en\">HNS</span></div></div>";
    return outer;
}
function init_top_center(){
    let outer = create_div("", "center");
    let nodes = (typeof nodes_nums === "number") ? nodes_nums : 0;
    let temp = create_div("", "status-pill");
    temp.innerHTML = "<span class=\"dot " + (nodes > 0 ? "on" : "off") + "\"></span>" + i18n_span("{0} 个存储节点在线", [nodes]);
    outer.appendChild(temp);
    temp = create_div("", "status-pill");
    temp.innerHTML = "<i class=\"fa fa-lock\" aria-hidden=\"true\"></i>" + i18n_span("SM4-CTR 端到端加密");
    outer.appendChild(temp);
    return outer;
}
function init_top_right(){
    let outer = create_div("", "right");
    let temp = create_div("search-bt", "op-item");
    temp.innerHTML = "<i class=\"fa fa-search\" aria-hidden=\"true\"></i>" + i18n_span("搜索");
    outer.appendChild(temp);
    temp = create_div("settings-bt", "op-item");
    i18n_attr(temp, "title", "设置中心：用户管理、存储管理、User Meta");
    temp.innerHTML = "<i class=\"fa fa-cog\" aria-hidden=\"true\"></i>" + i18n_span("设置");
    outer.appendChild(temp);
    temp = create_div("lang-bt-desk", "op-item lang-bt");
    i18n_attr(temp, "title", "切换语言");
    temp.innerHTML = "<i class=\"fa fa-globe\" aria-hidden=\"true\"></i>" + i18n_span("LANG_NAME");
    outer.appendChild(temp);
    temp = create_div("theme-bt-desk", "op-item theme-bt");
    temp.innerHTML = "<i class=\"fa fa-sun-o\" aria-hidden=\"true\"></i>";
    outer.appendChild(temp);
    temp = create_div("logout-bt", "op-item");
    temp.innerHTML = "<i class=\"fa fa-sign-out\" aria-hidden=\"true\"></i>" + i18n_span("退出");
    outer.appendChild(temp);
    return outer;
}
function init_top_sticky(){
    let outer = create_div("", "top-sticky");
    outer.appendChild(init_top_left());
    outer.appendChild(init_top_center());
    outer.appendChild(init_top_right());
    return outer;
}
function gap_bar(){
    let outer = create_div("", "guide-bar");
    let temp = document.createElement("i");
    temp.setAttribute("class", "fa fa-chevron-right");
    //temp.setAttribute("aria-hidden=", "true");
    outer.appendChild(temp);
    return outer;
}
function init_guide_row(){
    let outer = create_div("guide-row", "guide-row");
    let temp = create_div("", "gap");
    temp.innerHTML = "&emsp;";
    outer.appendChild(temp);
    temp = create_text("bar-0", "guide-item clickable", _t("根目录"));
    temp.addEventListener("click", bar_events);
    outer.appendChild(temp);
    outer.appendChild(gap_bar());
    return outer;
}
function get_chart(){
    let outer = create_div("", "show-chart");
    let temp = create_div("capacity_chart", "");
    outer.appendChild(temp);
    return outer;
}
function init_left_box(){
    let outer = create_div("", "left-box");
    outer.appendChild(get_chart());
    let temp = create_div("", "run-inf");
    let cache = create_div("", "title");
    cache.innerHTML = "<b>" + i18n_span("运行消息") + "</b>";
    temp.appendChild(cache);
    cache = create_div("run-inf-box", "inf-box style-1");
    i18n_attr(cache, "data-empty", "> 系统就绪，等待任务…");
    temp.appendChild(cache);
    outer.appendChild(temp);
    return outer;
}
function create_icon_selection(flag, value){
    let temp;
    if(flag){
        temp = create_div("icon-mode", "show-type selected");
        temp.innerHTML = "<i class=\"fa fa-th-large\" aria-hidden=\"true\"></i>";
    }else{
        temp = create_div("list-mode", "show-type");
        temp.innerHTML = "<i class=\"fa fa-list\" aria-hidden=\"true\"></i>";
    }
    temp.innerHTML += i18n_span(value);
    return temp;
}
function init_files_box_bottom(){
    let outer = create_div("", "box-bottom");
    let caption = create_div("", "box-caption");
    caption.innerHTML = "<i class=\"fa fa-hdd-o\" aria-hidden=\"true\"></i>" + i18n_span("我的文件") + "<small id=\"file-count\"></small>";
    outer.appendChild(caption);
    outer.appendChild(create_icon_selection(true, "图标"));   // i18n key
    outer.appendChild(create_icon_selection(false, "列表"));  // i18n key
    return outer;
}
function init_files_box(){
    let outer = create_div("", "files-box");
    let temp = create_div("show-files", "file-list style-1");
    temp.appendChild(draw_create());
    outer.appendChild(temp);
    outer.appendChild(init_files_box_bottom());
    return outer;
}
function init_footer(){
    let outer = create_div("", "footer");
    outer.innerHTML = "<span>© 2023–" + new Date().getFullYear() + " " + i18n_span("海纳存储") + "</span><span class=\"sep\">·</span>"
        + "<a class=\"gh-link\" href=\"https://github.com/Zijian-Zhou/Haina_Storage\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"GitHub\"><i class=\"fa fa-github\" aria-hidden=\"true\"></i>Powered by Haina_Storage</a>";
    return outer;
}
function listener(){
    $("#list-mode").click(function (){switch_icon();});
    $("#search-bt").click(function (){search_box();});
    $("#settings-bt").click(function (){hns_settings();});
    $("#lang-bt-desk").click(function (){open_lang_menu(this);});
    $("#theme-bt-desk").click(toggle_theme);
    $("#logout-bt").click(function (){
        set_out(_t("提示"), _t("确定退出系统？"));
    })
}
function set_out(title, mess){
    document.getElementById("mess-title").innerText = add_spaces(title);
    document.getElementById("inf").style.color = "#ff7b93";
    document.getElementById("inf").innerText = mess;
    clear_children("mess-button");
    let tar = document.getElementById("mess-button");
    let temp = create_div("logout-confirm", "mess-bt");
    temp.innerText = _t("确认");
    temp.addEventListener("click", function(){
        location.reload();
    })
    tar.appendChild(temp);
    temp = create_div("logout-cancel", "mess-bt");
    temp.innerText = _t("取消");
    temp.addEventListener("click", close_search);
    tar.appendChild(temp);
    switch_dialog();
}
function init_adder(){
    let outer = create_div("adder", "adder");
    outer.style.visibility = "hidden";
    let box = create_div("", "box");
    let temp = create_div("", "title");
    i18n_el(temp, "请选择操作");
    box.appendChild(temp);
    temp = create_div("", "buts");
    let cache = create_div("create-new-file", "bt");
    cache.innerHTML = "<i class=\"fa fa-cloud-upload\" aria-hidden=\"true\"></i>" + i18n_span("上传文件");
    temp.appendChild(cache);
    cache = create_div("create-new-folder", "bt");
    cache.innerHTML = "<i class=\"fa fa-folder-o\" aria-hidden=\"true\"></i>" + i18n_span("新建文件夹");
    temp.appendChild(cache);
    cache = create_div("create-cancel", "bt");
    cache.innerHTML = "<i class=\"fa fa-times\" aria-hidden=\"true\"></i>" + i18n_span("取消");
    temp.appendChild(cache);
    box.appendChild(temp);
    outer.appendChild(box);
    document.body.appendChild(outer);
}
function init_create_box(){
    let outer = create_div("create-new-folder-box", "adder");
    outer.style.visibility = "hidden";
    let box = create_div("", "box");
    let temp = create_div("", "title");
    i18n_el(temp, "新建文件夹");
    box.appendChild(temp);
    temp = create_button("folder-name-in", "", "", "text");
    i18n_attr(temp, "placeholder", "请输入文件夹名");
    box.appendChild(temp);
    temp = create_div("", "buts");
    let cache = create_div("confirm-new-folder", "bt");
    cache.innerHTML = "<i class=\"fa fa-check\" aria-hidden=\"true\"></i>" + i18n_span("确认");
    temp.appendChild(cache);
    cache = create_div("folder-creator-cancel", "bt");
    cache.innerHTML = "<i class=\"fa fa-times\" aria-hidden=\"true\"></i>" + i18n_span("取消");
    temp.appendChild(cache);
    box.appendChild(temp);
    outer.appendChild(box);
    document.body.appendChild(outer);
}
function init_create_mask(){
    let outer, box, temp ,cache;
    outer = create_div("create-new-mask", "create-new-mask");
    outer.style.visibility = "hidden";
    box = create_div("", "box");
    temp = create_div("", "box-title");
    i18n_el(temp, "上传文件");
    box.appendChild(temp);
    temp = create_div("up-area", "up-area");
    i18n_el(temp, "点击选择，或将文件拖拽到此处\n文件将在本地加密、分块后分发到存储节点");
    box.appendChild(temp);
    temp = document.createElement("input");
    temp.type = "file";
    temp.style.visibility = "hidden";
    temp.setAttribute("id", "files-list");
    temp.setAttribute("multiple", true);
    box.appendChild(temp);
    temp = create_div("log-file-area", "log-area style-1");
    box.appendChild(temp);
    temp = create_div("", "buttons");
    cache = create_div("upload-cancel", "button item");
    i18n_el(cache, "取消");
    temp.appendChild(cache);
    cache = create_div("confirm-upload", "button item");
    cache.innerHTML = "<i class=\"fa fa-cloud-upload\" aria-hidden=\"true\"></i>" + i18n_span("确认上传");
    temp.appendChild(cache);
    box.appendChild(temp);
    outer.appendChild(box);
    document.body.appendChild(outer);
    listen_events();
}
function listen_events(){
    file_container = document.getElementById("files-list");
    dropzone = document.getElementById('up-area');
    dropzone.addEventListener("dragenter", dropevents);
    dropzone.addEventListener("dragover", dropevents);
    dropzone.addEventListener("drop", dropevents);
    dropzone.addEventListener("dragleave", dropevents);
    dropzone.addEventListener("click", dropevents);
    dropzone.addEventListener("mouseover", dropevents);
    dropzone.addEventListener("mouseout", dropevents);
    file_container.addEventListener("change", loadfiles);
    document.getElementById("create").addEventListener("click", function (){
        document.getElementById("adder").style.visibility = "visible";
    })
    document.getElementById("upload-cancel").addEventListener("click", function (){
        document.getElementById("create-new-mask").style.visibility = "hidden";
    });
    document.getElementById("create-new-file").addEventListener("click", function (){
        document.getElementById("adder").style.visibility = "hidden";
        document.getElementById("create-new-mask").style.visibility = "visible";
    });
    document.getElementById("create-cancel").addEventListener("click", function (){
        document.getElementById("adder").style.visibility = "hidden";
    });
    document.getElementById("create-new-folder").addEventListener("click", function (){
        document.getElementById("create-new-folder-box").style.visibility = "visible";
        document.getElementById("folder-name-in").value = "";
    });
    document.getElementById("folder-creator-cancel").addEventListener("click", function (){
        document.getElementById("adder").style.visibility = "hidden";
        document.getElementById("create-new-folder-box").style.visibility = "hidden";
    });
    document.getElementById("folder-name-in").addEventListener("focus", function (){
        if(document.getElementById("folder-name-in").value == _t("请输入文件夹名")){
            document.getElementById("folder-name-in").value = "";
        }
    });
    document.getElementById("confirm-upload").addEventListener("click", function (){
        pre_upload();
    });
    document.getElementById("confirm-new-folder").addEventListener("click", function(){
        check_create_new_folder();
    });

}
function check_folder_name(name){
    for(let i = 0 ;i < struction.fs.length;i++){
        if(struction.fs[i].father == struction.cur && struction.fs[i].type == "D" && struction.fs[i].name == name){
            return true;
        }
    }
    return false;
}
function check_create_new_folder(){
    let tar = document.getElementById("folder-name-in");
    if(tar.value == ""){
        set_messs_box(_t("提示"), _t("未输入文件夹名称!"));
        return;
    }else if(tar.value == _t("请输入文件夹名")){
        set_messs_box(_t("提示"), _t("非法文件夹名称!"));
        return;
    }else if(check_folder_name(tar.value)){
        set_messs_box(_t("提示"), _t("当前路径已存在该文件夹!"));
        return;
    }
    struction.cnt++;
    struction.fs.push({
        id: struction.cnt,
        name: tar.value,
        type: "D",
        size: 0,
        last_date: get_this_time(),
        father: guider.cur
    });
    build_files_view();
    document.getElementById("create-new-folder-box").style.visibility = "hidden";
    document.getElementById("create-new-mask").style.visibility = "hidden";
    document.getElementById("adder").style.visibility = "hidden";
    update_user_meta();
}
function rebuild_desktop(){
    let desktop = document.getElementById("mask");
    desktop.setAttribute("id", "desktop");
    desktop.setAttribute("class", "desktop");
    desktop.appendChild(init_top_sticky());
    desktop.appendChild(init_guide_row());
    desktop.appendChild(init_left_box());
    desktop.appendChild(init_files_box());
    desktop.appendChild(init_footer());
    listener();
    init_adder();
    init_create_box();
    init_create_mask();
    init_rename_box();
    sync_theme_buttons();
    document.getElementById("loader").style.visibility = "hidden";
}
function disk_init(){
    res_cancel();
    login_init();
}
function get_user_meta(){
    let res = Module.FS.readFile('./user_meta.dat');
    let ec = new TextDecoder();
    struction = JSON.parse(ec.decode(res));
    guider.cur = 0;
    guider.super = -1;
    capacity_option.title.subtext = _t("已用容量") + convert_unit(struction.size);
    capacity_option.series[0].data = [{ value: struction.size, name: _t('根目录') }]
    console.log(struction, struction.size);
    build_files_view();
    add_runinf({key: "用户 Meta 解析完成，欢迎回来 {0}", args: [struction.username]});
}
function process_data(file){
    return new Promise( (resolve) => {
        file = file_container.files[file];
        let filecache_path = "source-" +  file.name + ".dat";
        let freader = new FileReader();
        freader.readAsArrayBuffer(file);
        freader.onload = function (){
            console.log(freader.result);
            Module.FS.writeFile(filecache_path, new Uint8Array(freader.result));
            let tempmess = document.getElementById("loader-inf").innerText;
            let temp_mess = document.getElementById("loader-inf").innerText;
            document.getElementById("loader-inf").innerText = _t("数据加密中... ...");
            var nums = pre_init(filecache_path, 10);
            document.getElementById("loader-inf").innerText = tempmess;
            document.getElementById("loader-inf").innerText = tempmess;
            if(!check_blocks(nums)) return;
            let node = get_node();
            let mask = buf2hex(Module.FS.readFile('metafile.dat')).toUpperCase();
            console.log("mask up", mask);
            block_upload("/cache/cache_" + 0, node, mask);
            getnext_Beginner(1, nums, node, mask, false).then( () => {
                resolve(node);
            })
        };
    })
}
function process_tran_data(file){
    return new Promise( (resolve) => {
        file = trans_list.items[file].getAsFile();
        let filecache_path = "source-" +  file.name + ".dat";
        let freader = new FileReader();
        freader.readAsArrayBuffer(file);
        freader.onload = function (){
            console.log(freader.result);
            Module.FS.writeFile(filecache_path, new Uint8Array(freader.result));
            document.getElementById("loader-inf").innerText = _t("数据加密中... ...");
            var nums = pre_init(filecache_path, 10);
            if(!check_blocks(nums)) return;
            let node = get_node();
            let mask = buf2hex(Module.FS.readFile('metafile.dat')).toUpperCase();
            block_upload("/cache/cache_" + 0, node, mask);
            getnext_Beginner(1, nums, node, mask, false).then( () => {
                resolve(node);
            })
        };
    })
}
function accumulate_size(id, size){
    let dirs = get_grandpas(id);
    console.log(dirs);
    for(let i = 0;i<struction.fs.length;i++){
        for(let j = 0;j<dirs.length;j++){
            if(dirs[j].id == struction.fs[i].id && struction.fs[i].type == "D"){
                struction.fs[i].size += size;
            }
        }
    }
}
async function pre_upload(uname, pwd){
    if(file_container.files.length == 0 && trans_list.items.length == 0){
        set_messs_box(_t("错误"), _t("未选择任何文件"))
        return
    }
    let sum = file_container.files.length + trans_list.items.length;
    let cnt = 0;
    document.getElementById("loader-inf").innerText = _t("请勿刷新！正在上传数据... ...");
    document.getElementById("loader").style.visibility = "visible";
    for(let i = 0; i < file_container.files.length; i++, cnt++){
        let file_inf = file_container.files[i];
        if(check_cur(file_inf.name)){
            continue;
        }
        document.getElementById("loader-inf").innerText = _t("请勿刷新！正在上传数据... ...\n已完成") + (100 * (i/sum)).toFixed(2) + _t("%, 请稍候... ...");
        let first_loc = await process_data(i);
        struction.cnt++;
        struction.size += file_inf.size;
        let mask = buf2hex(Module.FS.readFile('metafile.dat')).toUpperCase();
        console.log("write mask up", mask);
        let ptrs = get_pointer_domain("/cache/cache_0", mask);
        struction.fs.push({
            id: struction.cnt,
            name: file_inf.name,
            type: "F",
            hash: sm3_file("source-" +  file_inf.name + ".dat"),
            first: ptrs.cur,
            mask: mask,
            size: file_inf.size,
            last_date: get_this_time(),
            father: guider.cur,
            header_loc: first_loc,
        })
        accumulate_size(struction.cnt, file_inf.size);
    }

    for(let i = 0; i < trans_list.files.length; i++, cnt++){
        let file_inf = trans_list.files[i];
        if(check_cur(file_inf.name)){
            continue;
        }
        document.getElementById("loader-inf").innerText = _t("请勿刷新！正在上传数据... ...\n已完成") + (100 * (cnt/sum)).toFixed(2) + _t("%, 请稍候... ...");
        let first_loc = await process_tran_data(i);
        struction.cnt++;
        struction.size += file_inf.size;
        let mask = buf2hex(Module.FS.readFile('metafile.dat')).toUpperCase();
        let ptrs = get_pointer_domain("/cache/cache_0", mask);
        struction.fs.push({
            id: struction.cnt,
            name: file_inf.name,
            type: "F",
            hash: sm3_file("source-" +  file_inf.name + ".dat"),
            first: ptrs.cur,
            mask: mask,
            size: file_inf.size,
            last_date: get_this_time(),
            father: guider.cur,
            header_loc: first_loc,
        })
        accumulate_size(struction.cnt, file_inf.size);
    }
    let tar = document.getElementById("icon-mode");
    if(tar.className == "show-type selected"){
        build_files_view();
    }else{
        listview();
    }
    file_container.value = '';
    getin_list = [];
    trans_list = new DataTransfer();
    clear_children("log-file-area");
    document.getElementById("loader").style.visibility = "hidden";
    document.getElementById("create-new-mask").style.visibility = "hidden";
    update_user_meta();
}
function login_init(){
    clear_children("mask");
    rebuild_desktop();
    enforce_close();
    capacity_chart = echarts.init(document.getElementById('capacity_chart'));
    window.addEventListener("resize", function (){ if(capacity_chart) capacity_chart.resize(); });
    get_user_meta();
}
function draw_list_title(){
    let outer, temp;
    outer = create_div("", "list-item list-title");
    temp = create_div("", "name");
    temp.innerText = _t("名称");
    outer.appendChild(temp);
    temp = create_div("", "date");
    temp.innerText = _t("修改时间");
    outer.appendChild(temp);
    temp = create_div("", "size");
    temp.innerText = _t("大小");
    outer.appendChild(temp);
    temp = create_div("", "ops");
    temp.innerText = _t("操作");
    outer.appendChild(temp);
    return outer;
}
function draw_list_folder(item){
    let outer, temp, cache;
    outer = create_div("item-" + item.id, "list-item");
    temp = create_div("", "name");
    cache = create_div("", "icon");
    cache.innerHTML = "<i class=\"fa fa-folder-open\" aria-hidden=\"true\"></i>"
    temp.appendChild(cache);
    cache = document.createElement("p");
    cache.innerText = item.name;
    temp.appendChild(cache);
    outer.appendChild(temp);
    temp = create_div("", "date");
    temp.innerText = item.last_date;
    outer.appendChild(temp);
    temp = create_div("", "size");
    temp.innerText = convert_unit(item.size);
    outer.appendChild(temp);
    temp = create_div("", "ops");
    cache = create_div("opo-item-" + item.id, "op");
    cache.innerText = _t("打开");
    temp.appendChild(cache);
    cache = create_div("opd-item-" + item.id, "op");
    cache.innerText = _t("删除");
    cache.addEventListener("click", folder_events);
    temp.appendChild(cache);
    cache = create_div("opr-item-" + item.id, "op");
    cache.addEventListener("click", folder_events);
    cache.innerText = _t("重命名");
    temp.appendChild(cache);
    outer.appendChild(temp);
    outer.addEventListener("click", folder_events);
    return outer;
}
function draw_list_file(item){
    let outer, temp, cache, buf;
    outer = create_div("item-" + item.id, "list-item");
    temp = create_div("", "name");
    cache = create_div("", "icon");
    buf = create_div("", "document");
    buf.innerHTML = "<i class=\"fa fa-file-text\" aria-hidden=\"true\"></i>";
    cache.appendChild(buf);
    buf = create_div("", "lock");
    buf.innerHTML = "<i class=\"fa fa-lock\" aria-hidden=\"true\"></i>";
    cache.appendChild(buf);
    temp.appendChild(cache);
    cache = document.createElement("p");
    cache.innerText = item.name;
    temp.appendChild(cache);
    outer.appendChild(temp);
    temp = create_div("", "date");
    temp.innerText = item.last_date;
    outer.appendChild(temp);
    temp = create_div("", "size");
    temp.innerText = convert_unit(item.size);
    outer.appendChild(temp);
    temp = create_div("", "ops");
    cache = create_div("opg-item-" + item.id, "op");
    cache.innerText = _t("下载");
    cache.addEventListener("click", file_events);
    temp.appendChild(cache);
    cache = create_div("opd-item-" + item.id, "op");
    cache.innerText = _t("删除");
    cache.addEventListener("click", file_events)
    temp.appendChild(cache);
    cache = create_div("opr-item-" + item.id, "op");
    cache.addEventListener("click", file_events);
    cache.innerText = _t("重命名");
    temp.appendChild(cache);
    outer.appendChild(temp);
    outer.addEventListener("dblclick", file_events);
    return outer;
}
function listview(){
    let outer = document.getElementById("show-files");
    clear_children("show-files");
    outer.appendChild(draw_list_title());
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].father == guider.cur && struction.fs[i].type == "D"){
            outer.appendChild(draw_list_folder(struction.fs[i]));
        }
    }
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].father == guider.cur && struction.fs[i].type == "F"){
            outer.appendChild(draw_list_file(struction.fs[i]));
        }
    }
    update_file_count();
    let temp = create_div("create", "list-item list-create");
    temp.setAttribute("data-label", _t("新建 / 上传"));
    temp.innerHTML = "<i class=\"fa fa-plus-square-o\" aria-hidden=\"true\"></i>";
    outer.appendChild(temp);
    document.getElementById("create").addEventListener("click", function (){
        document.getElementById("adder").style.visibility = "visible";
    });
}
function iconview(){
    build_files_view(false);
}
function switch_icon(){
    let icon = document.getElementById("icon-mode");
    let list = document.getElementById("list-mode");
    if(icon.getAttribute("class") == "show-type selected"){
        icon.setAttribute("class", "show-type");
        list.setAttribute("class", "show-type selected");
        listview();
        $("#icon-mode").click(function (){switch_icon();});
        $("#list-mode").unbind();
    }else{
        list.setAttribute("class", "show-type");
        icon.setAttribute("class", "show-type selected");
        iconview();
        $("#icon-mode").unbind();
        $("#list-mode").click(function (){switch_icon();});
    }
}
function create_search_header(){
    let outer = create_div("", "results-header");
    let temp = create_div("", "header-td");
    temp.innerText = _t("名称");
    outer.appendChild(temp);
    temp = create_div("", "header-td op-td");
    temp.innerText = _t("修改时间");
    outer.appendChild(temp);
    temp = create_div("", "header-td op-td");
    temp.innerText = _t("大小");
    outer.appendChild(temp);
    temp = create_div("", "header-td op-td");
    temp.innerText = _t("操作");
    outer.appendChild(temp);
    return outer
}
function recover_dialog(){
    let temp = create_text("inf", "", "");
    temp.innerText = "some inf"
    document.getElementById("mess-content").appendChild(temp);
    temp = create_div("mess-comfirm", "mess-bt");
    temp.innerText = _t("确认");
    document.getElementById("mess-button").appendChild(temp);
}
function enforce_close(){
    document.getElementById("dialog").style.visibility = "hidden";
}
function close_search(){
    clear_children("mess-content");
    clear_children("mess-button");
    recover_dialog();
    switch_dialog();
    enforce_close();
}
function add_options(file){
    let outer, temp;
    outer = create_div("", "header-td op-td ops");
    temp = create_div("search-item-" + file.id, "ops-op");
    if(file.type == "D"){
        temp.innerText = _t("打开");
        temp.addEventListener("click", folder_events);
        outer.appendChild(temp);
        temp = create_div("opd-item-" + file.id, "ops-op");
        temp.innerText = _t("删除");
        temp.addEventListener("click", folder_events);
    }else{
        temp.innerText = _t("下载");
        temp.addEventListener("click", file_events);
        outer.appendChild(temp);
        temp = create_div("opd-item-" + file.id, "ops-op");
        temp.innerText = _t("删除");
        temp.addEventListener("click", file_events);
    }
    outer.appendChild(temp);
    temp = create_div("opr-item-" + file.id, "ops-op");
    temp.addEventListener("click", file_events);
    temp.innerText = _t("重命名");
    outer.appendChild(temp);
    return outer;
}
// Writes text into el with every case-insensitive occurrence of key in <mark>.
function mark_text(el, text, key){
    if(!key){ el.innerText = text; return; }
    let lower = text.toLowerCase(), k = key.toLowerCase(), i = 0, j;
    while((j = lower.indexOf(k, i)) !== -1){
        el.appendChild(document.createTextNode(text.slice(i, j)));
        let m = document.createElement("mark");
        m.innerText = text.slice(j, j + k.length);
        el.appendChild(m);
        i = j + k.length;
    }
    el.appendChild(document.createTextNode(text.slice(i)));
}
function add_search_item(file, key){
    let outer, temp, cache;
    outer = create_div("search-item-" + file.id, "results-header over");
    temp = create_div("", "header-td result-name");
    temp.innerHTML = "<i class=\"fa " + (file.type == "D" ? "fa-folder-open" : "fa-file-text") + "\" aria-hidden=\"true\"></i>";
    cache = document.createElement("span");
    mark_text(cache, file.name, key);
    temp.appendChild(cache);
    temp.title = get_grandpas(file.father).map(function (d){ return d.name; }).join(" / ") + " / " + file.name;
    outer.appendChild(temp);
    temp = create_div("", "header-td op-td");
    temp.innerText = file.last_date;
    outer.appendChild(temp);
    temp = create_div("", "header-td op-td");
    temp.innerText = convert_unit(file.size);
    outer.appendChild(temp);
    outer.appendChild(add_options(file));
    return outer;
}
// Plain, case-insensitive substring match (names are not regular expressions).
function search_file(){
    let key = document.getElementById("search-input").value.trim();
    let tar = document.getElementById("results-items");
    clear_children("results-items");
    if(key === "") return;
    let k = key.toLowerCase(), hits = 0;
    for(let i=0;i<struction.fs.length;i++){
        if(struction.fs[i].id != 0 && struction.fs[i].name.toLowerCase().indexOf(k) !== -1){
            tar.appendChild(add_search_item(struction.fs[i], key));
            hits++;
        }
    }
    if(hits === 0){
        let none = create_div("", "results-empty");
        none.innerText = _t("未找到包含「") + key + _t("」的文件或文件夹");
        tar.appendChild(none);
    }
}
var search_timer = null;
function search_box(){
    document.getElementById("mess-title").innerText = add_spaces(_t("搜索文件"));
    clear_children("mess-content");

    let box = document.getElementById("mess-content");
    let outer = create_div("", "search-box");
    let temp = create_div("", "search-panel");
    let cache = create_text("", "", _t("请输入文件名: "));
    temp.appendChild(cache);
    cache = create_button("search-input", "search-input", "", "text");
    cache.setAttribute("placeholder", _t("文件或文件夹名称"));
    cache.setAttribute("autocomplete", "off");
    cache.addEventListener("keydown", function (e){ if(e.key === "Enter"){ clearTimeout(search_timer); search_file(); } });
    // Search as you type; IME composition (pinyin) is finished before searching.
    cache.addEventListener("input", function (e){
        if(e.isComposing) return;
        clearTimeout(search_timer);
        search_timer = setTimeout(search_file, 120);
    });
    cache.addEventListener("compositionend", function (){
        clearTimeout(search_timer);
        search_timer = setTimeout(search_file, 0);
    });
    temp.appendChild(cache);
    cache = document.createElement("i");
    cache.setAttribute("id", "search-file-bt");
    cache.setAttribute("class", "fa fa-search sbt");
    cache.addEventListener("click", search_file);
    //cache.setAttribute("aria-hidden", "true");
    temp.appendChild(cache);
    outer.appendChild(temp);
    temp = create_div("search-results", "search-results");
    temp.appendChild(create_search_header());
    cache = create_div("results-items", "results-items style-1");
    cache.setAttribute("data-empty", _t("输入关键字即可实时搜索"));
    temp.appendChild(cache);
    outer.appendChild(temp);
    box.appendChild(outer);


    document.getElementById("mess-comfirm").innerText = _t("关闭");
    document.getElementById("mess-comfirm").addEventListener("click", close_search);

    switch_dialog();
    setTimeout(function (){ document.getElementById("search-input").focus(); }, 50);
}
function drawawesome(class_name, arir){
    let outer = document.createElement("i");
    outer.setAttribute("class", class_name);
    //outer.setAttribute("aria-hidden", aria);
    return outer;
}
function draw_file_icon(type, name, size, date){
    let outer = create_div("", "item");
    let temp;
    if(type){
        temp = create_div("", "icon-folder");
    }else{
        temp = create_div("", "icon-file");
    }
    temp.appendChild(drawawesome("fa fa-folder-open", "true"));
    outer.appendChild(temp);
    temp = create_div("", "name");
    temp.innerText = name;
    outer.appendChild(temp);
    temp = create_div("", "date");
    temp.innerText = date;
    outer.appendChild(temp);
    temp = create_div("", "size");
    temp.innerText = size;
    outer.appendChild(temp);
    return outer;
}
class recovery{
    constructor(header, mask, flag=false, defilename="./user_meta.dat", downpath="/downloads") {
        this.files = Module.FS.readdir(downpath);
        this.nums = this.files.length - 2;
        this.flag = flag;
        this.defile = defilename;
        this.downdir = downpath + "/";
        this.prefix = this.downdir + "down_";
        this.header = header;
        this.mask = mask;
        this.blocks = {}
        this.chian = []
        this.offset = null;
        this.key = new Uint8Array(32);
    }

    chain_inf(){
        console.log(this.files, this.nums)
        for(let i = 0;i<this.nums+2;i++){
            console.log("blocks i ", i);
            if(this.files[i] != "." && this.files[i] != ".."){
                console.log("blocks for in i ", i);
                let temp = get_pointer_domain(this.downdir + this.files[i], this.mask);
                this.blocks[temp.cur] = temp;
                console.log("blocks temp:", temp)
            }
        }
    }

    construct_chain(){
        let flag = true;
        let name = this.header;
        let cnt = 0;
        while(flag){
            this.chian.push(name);
            console.log(this.blocks, name)
            name = this.blocks[name].next;
            if(name == this.header){
                flag = false;
            }
            cnt++;
            if(cnt > this.nums){
                return false;
            }
        }
        if(this.flag){this.chian.shift();}
    }

    get_key(){
        var FStreams = [];
        for(let i = 0;i<this.chian.length;i++){
            let path = this.prefix + this.chian[i] +".dat";
            var temp = Module.FS.open(path, "r");
            console.log("open :", temp, path);
            FStreams.push(temp);
        }
        let cnt = -1;
        /*if(this.flag){
            Module.FS.close(FStreams[0]);
            FStreams.shift();
        }*/
        this.offset = new Array(this.chian.length);
        for(let i = 0;i<this.chian.length;i++){this.offset[i]=0;}
        for(let i = 0;i<32;i++){
            let modv = i % this.chian.length;
            if(modv==0 && 32 / this.chian.length > modv){
                cnt += 1;
            }
            let buf = new Uint8Array(1);
            console.log("get key:", FStreams[modv], buf, 0, 1, modv, cnt, 96+cnt)
            Module.FS.read(FStreams[modv], buf, 0, 1, 96+cnt);
            this.offset[modv] += 1;
            this.key[i] = buf;
        }
        for(let i = 0;i<this.chian.length;i++){Module.FS.close(FStreams[i]);}
    }

    generate(){
        let cf = Module.FS.open('./download.dat', "w+");
        Module.FS.close(cf);
        cf = Module.FS.open('./download.dat', "a+");
        for(let i = 0;i<this.chian.length;i++){
            let path = this.prefix + this.chian[i] +".dat";
            let temp = Module.FS.open(path, "r");
            let readsize = Module.FS.stat(path).size - 96 - this.offset[i];
            let buf = new Uint8Array(readsize);
            console.log(path, "readsize:", readsize, "off:", 96 + this.offset[i]);
            Module.FS.read(temp, buf, 0, readsize, 96 + this.offset[i]);
            Module.FS.write(cf, buf, 0, readsize);
            Module.FS.close(temp);
            //remove(path);
        }
        Module.FS.close(cf);
    }

    decrypt(){
        Module.FS.writeFile('key.temp', this.key, {encoding: "binary"});
        // 0 = ok, -1 = I/O error
        let rc = decrypt_file('./download.dat', this.defile, "./key.temp");
        if(rc !== 0) console.log("decrypt failed, code", rc);
        return rc === 0;
    }
    show_file(){
        let res = Module.FS.readFile(this.defile);
        let ec = new TextDecoder();
        res = ec.decode(res);
        console.log("de-res", res);
    }

    start(){
        this.chain_inf();
        // construct_chain() returns false on a broken chain, undefined otherwise
        if(this.construct_chain() === false){return false;}
        this.get_key();
        this.generate();
        if(!this.decrypt()){return false;}
        this.show_file();
        return true;
    }
}
function convert_unit(size){
    if(size == 0){
        return "0B"
    }
    let base = 1024;
    let unit = ['B','KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    let i = Math.floor(Math.log(size) / Math.log(base));
    return (size / Math.pow(base, i)).toPrecision(3) + unit[i];
}
function check_in(file){
    for(let i = 0;i < getin_list.length; i++){
        let temp = getin_list[i];
        if(temp == file.name) return true;
    }
    return check_cur(file);
}
function check_cur(file){
    for(let i = 0;i < struction.fs.length; i++){
        let temp = struction.fs[i];
        if(temp.type == "F" && guider.cur == temp.father && temp.name == file.name) return true;
    }
    return false
}
function add_file_item(){
    for(let i = 0; i < file_container.files.length; i++){
        let file = file_container.files[i];
        if(check_in(file)){
            continue;
        }
        getin_list.push(file.name);
        let outer = create_div(file.lastModified + "-" + file.name, "item");
        let temp = document.createElement("span");
        temp.innerText = file.name;
        outer.appendChild(temp);
        temp = create_div("trash-" + file.lastModified + "-" + file.name, "trash");
        temp.innerHTML = "<i class=\"fa fa-trash-o\"></i>"
        outer.appendChild(temp);
        document.getElementById("log-file-area").appendChild(outer);
    }
}
function addfile2con(file){
    trans_list.items.add(file);
}
function dropevents(e){
    e.preventDefault();
    if(e.type == "drop"){
        console.log("drop");
        for (let file of e.dataTransfer.files) {
            console.log(file)
            if(check_in(file)){
                continue;
            }
            addfile2con(file);
            getin_list.push(file.name);
            let outer = create_div(file.lastModified + "-" + file.name, "item");
            let temp = document.createElement("span");
            temp.innerText = file.name;
            outer.appendChild(temp);
            temp = create_div("trash-" + file.lastModified + "-" + file.name, "trash");
            temp.innerHTML = "<i class=\"fa fa-trash-o\"></i>"
            outer.appendChild(temp);
            document.getElementById("log-file-area").appendChild(outer);
        }

        dropzone.classList.remove("active");
    }else if(e.type == "dragenter"){
        dropzone.classList.add("active");
    }else if(e.type == "dragover"){
        dropzone.classList.add("active");
    }else if(e.type == "dragleave"){
        dropzone.classList.remove("active");
    }else if(e.type == "click"){
        console.log("click");
        file_container.click();
    }else if(e.type == "mouseover"){
        dropzone.classList.add("active");
    }else if(e.type == "mouseout"){
        dropzone.classList.remove("active");
    }
}
function loadfiles(e) {
    e.preventDefault();
    if(e.type == "change"){
        add_file_item();
    }
}
function big_date(date){
    let pos = date.indexOf(" ");
    return date.substring(0, pos);
}
function reduced_name(name){
    if(name.length <= 17) return name;
    return name.substring(0, 20) + "...";
}
function get_grandpas(id){
    let dirs = []
    while(id != 0){
        for(let i = 0;i<struction.fs.length;i++){
            if(struction.fs[i].id == id){
                dirs.push({id: struction.fs[i].id, name: struction.fs[i].name});
                id = struction.fs[i].father;
            }
        }
    }
    dirs.push({id: 0, name: _t("根目录")})
    return dirs.reverse();
}
function bar_events(e){
    e.preventDefault();
    if(e.type == "click"){
        open_folder(this.id.substring(4));
    }
}
function redraw_bars(id){
    clear_children("guide-row");
    let dirs = get_grandpas(id);
    let tar = document.getElementById("guide-row");
    let temp = create_div("", "gap");
    temp.innerHTML = "&emsp;";
    tar.appendChild(temp);
    for(let i = 0;i<dirs.length;i++){
        temp = create_text("bar-" + dirs[i].id, "guide-item clickable", dirs[i].name);
        temp.addEventListener("click", bar_events);
        tar.appendChild(temp);
        tar.appendChild(gap_bar());
    }
}
function open_folder(id){
    id = parseInt(id);
    guider.super = guider.cur;
    guider.cur = id;
    redraw_bars(id);
    redraw_chart();
    let tar = document.getElementById("icon-mode");
    if(tar.className == "show-type selected"){
        build_files_view();
    }else{
        listview();
    }
}
function folder_events(e){
    console.log(this.id);
    e.stopPropagation();
    e.preventDefault();
    if(document.getElementById("dialog").style.visibility == "visible"){
        document.getElementById("dialog").style.visibility = "hidden";
        close_search();
    }

    if(e.type == "click" && this.id.substring(0, 4) == "item"){
        open_folder(this.id.substring(5));
    }else if(e.type == "click" && this.id.substring(0, 11) == "search-item"){
        open_folder(this.id.substring(12));
    }else if(e.type == "click" && this.id.substring(0, 3) == "opd"){
        delete_folder(this.id.substring(9));
    }else if(e.type == "click" && this.id.substring(0, 3) == "opr"){
        let idn = this.id.substring(9);
        ready_rename(idn);
    }
}
function file_events(e){
    e.preventDefault();
    if(document.getElementById("dialog").style.visibility == "visible"){
        document.getElementById("dialog").style.visibility = "hidden";
        close_search();
    }

    if(e.type == "click" && this.id.substring(0, 3) == "opd"){
        let idn = this.id.substring(9);
        ready_del_file(idn);

    }else if(e.type == "click" && this.id.substring(0, 3) == "opr"){
        let idn = this.id.substring(9);
        ready_rename(idn);
    }else if(e.type == "dblclick" || (e.type == "click" && (this.id.substring(0, 3) == "opg" || this.id.substring(0, 11) == "search-item"))){
        let idn = null;
        let file_inf = null;
        if(e.type == "dblclick"){
            idn = this.id.substring(5);
        }else if(e.type == "click" && this.id.substring(0, 3) == "opg"){
            idn = this.id.substring(9);
        }else if(e.type == "click" && this.id.substring(0, 11) == "search-item"){
            idn = this.id.substring(12);
        }
        if(idn == null){
            set_messs_box(_t("错误!"), _t("Meta映射出错!"));
            return;
        }else{
            idn = parseInt(idn);
        }
        for(let i = 0;i < struction.fs.length ; i++){
            if(struction.fs[i].id == idn){
                file_inf = struction.fs[i];
                break;
            }
        }
        if(file_inf!=null){
            file_download(file_inf);
        }else{
            set_messs_box(_t("错误!"), _t("Meta映射出错!"));
        }
    }
}
function draw_folder(item){
    let outer = create_div("item-" + item.id, "item");
    let temp = create_div("", "icon-folder");
    temp.innerHTML = "<i class=\"fa fa-folder-open\" aria-hidden=\"true\"></i>";
    outer.appendChild(temp);
    temp = create_div("", "name");
    temp.innerText = item.name;
    outer.title = item.name;
    outer.appendChild(temp);
    temp = create_div("", "date");
    temp.innerText = big_date(item.last_date);
    outer.appendChild(temp);
    temp = create_div("", "size");
    temp.innerText = convert_unit(item.size);
    outer.appendChild(temp);
    outer.addEventListener("click", folder_events);
    return outer;
}
function draw_file(item){
    let outer = create_div("item-" + item.id, "item");
    let temp = create_div("", "icon-file");
    let cache = create_div("", "document");
    cache.innerHTML = "<i class=\"fa fa-file-text\" aria-hidden=\"true\"></i>";
    temp.appendChild(cache);
    cache = create_div("", "lock");
    cache.innerHTML = "<i class=\"fa fa-lock\" aria-hidden=\"true\"></i>";
    temp.appendChild(cache);
    outer.appendChild(temp);
    temp = create_div("", "name");
    temp.innerText = item.name;
    outer.title = item.name + _t("（双击下载）");
    outer.appendChild(temp);
    temp = create_div("", "date");
    temp.innerText = big_date(item.last_date);
    outer.appendChild(temp);
    temp = create_div("", "size");
    temp.innerText = convert_unit(item.size);
    outer.appendChild(temp);
    outer.addEventListener("dblclick", file_events);
    return outer;
}
function draw_create(){
    let cache = create_div("create", "item create");
    cache.setAttribute("data-label", _t("新建 / 上传"));
    cache.innerHTML = "<i class=\"fa fa-plus-square-o\" aria-hidden=\"true\"></i>";
    return cache;
}
function update_file_count(){
    let tar = document.getElementById("file-count");
    if(tar == null || struction == null) return;
    let dirs = 0, files = 0;
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].father != guider.cur) continue;
        if(struction.fs[i].type == "D") dirs++;
        else if(struction.fs[i].type == "F") files++;
    }
    tar.innerText = _t("{0} 个文件夹 · {1} 个文件", [dirs, files]);
}
function redraw_chart(){
    let sum = 0, items = [];
    capacity_option.title.text = _t("容量分布");
    capacity_option.graphic[1].style.text = _t("已用容量");
    theme_chart();
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].father == guider.cur){
            sum += struction.fs[i].size;
            if(struction.fs[i].size > 0) items.push({value: struction.fs[i].size, name: struction.fs[i].name});
        }
    }
    // Largest first; past 7 slices the rest fold into one neutral "其他".
    items.sort(function (a, b){ return b.value - a.value; });
    let data = items.slice(0, CAPACITY_COLORS.length);
    if(items.length > CAPACITY_COLORS.length){
        let rest = 0;
        for(let i = CAPACITY_COLORS.length;i<items.length;i++) rest += items[i].value;
        data.push({value: rest, name: _t("其他"), itemStyle: {color: HNS_THEME === "light" ? CAPACITY_OTHER_LIGHT : CAPACITY_OTHER}});
    }
    if(data.length == 0){
        data = [{value: 1, name: _t("空"), itemStyle: {color: "rgba(" + css_var("--line-rgb") + ",0.12)"}, tooltip: {show: false}, emphasis: {disabled: true}}];
    }
    capacity_option.series[0].data = data;
    capacity_option.legend.show = items.length > 0;
    capacity_option.graphic[0].style.text = convert_unit(sum);
    capacity_option.title.subtext = items.length + _t(" 项占用空间");
    capacity_chart.setOption(capacity_option, true);
}
function build_files_view(flag=true){
    let outer = document.getElementById("show-files");
    clear_children("show-files");
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].father == guider.cur && struction.fs[i].type == "D"){
            outer.appendChild(draw_folder(struction.fs[i]));
        }
    }
    for(let i = 0;i<struction.fs.length;i++){
        if(struction.fs[i].father == guider.cur && struction.fs[i].type == "F"){
            outer.appendChild(draw_file(struction.fs[i]));
        }
    }
    outer.appendChild(draw_create());
    document.getElementById("create").addEventListener("click", function (){
        document.getElementById("adder").style.visibility = "visible";
    })
    update_file_count();
    if(flag){
        redraw_chart();
    }
}
function clear_caches(){
    let files = Module.FS.readdir('/cache');
    for(let i = 0;i<files.length;i++){
        if (files[i] != "." && files[i] != ".."){
            remove("/cache/"+files[i]);
        }
    }
}
function regenerate_user_meta(){
    return new Promise((resolve) => {
        let data_domain = JSON.stringify(struction);
        let ec = new TextEncoder();
        data_domain = ec.encode(data_domain);
        clear_caches();
        Module.FS.writeFile("source.dat", data_domain);
        let pt = hex2buf(user_mask);
        var nums = pre_init_res("source.dat", 2, pt, struction.username);
        Module._free(pt);
        if(!check_blocks(nums)) return;
        let node = get_node();
        block_upload("/cache/cache_" + 0, node, user_mask);
        getnext_Beginner(1, nums, node, user_mask, false).then(() => {
            resolve();
        })
    })
}
function delete_block(hash, mask, loc, close_flag=false){
    return new Promise(resolve => {
        let url = "http://" + loc + "/deleteblock/";
        get_check_token(url, "").then(function (check_token) {
            $.ajax({
                url: url,
                type: "POST",
                xhrFields: {
                    withCredentials: true
                },
                crossDomain: true,
                data: {
                    "data": JSON.stringify({"code": 0, "block": hash, "execution": sm3(mask+hash)}),
                    "csrfmiddlewaretoken": check_token,
                },
                success: async function (res) {
                    console.log(res);
                    console.log(mask+hash, sm3(mask+hash));
                    res = JSON.parse(res);
                    if(res.code == 0){
                        add_runinf(_t("数据块") + hash + _t("删除成功!"));
                        if(close_flag){
                            document.getElementById("loader-inf").innerText = _t("正在重载用户Meta... ...");
                            //await regenerate_user_meta();
                        }
                    }else{
                        add_runinf(_t("数据块") + hash + _t("删除失败!"));
                        set_messs_box(_t("错误"), _t("数据块") + hash + _t("删除失败!"));
                    }
                    resolve();
                }
            });
        });
    })
}
function transe_remove(hash, mask){
    return new Promise((resolve, reject) => {
        $.ajax({
            url: "/checkblock/",
            type: "POST",
            data: {
                "data": JSON.stringify({"block": hash, "code": 1}),
                "csrfmiddlewaretoken": document.getElementsByName("csrfmiddlewaretoken")[0].value,
            },
            success: function (res){
                res = JSON.parse(res);
                console.log(res);
                if(res.code == 0){
                    document.getElementById("loader").style.visibility = "hidden";
                    add_runinf(_t("用户Meta不存在!更新失败!"));
                    set_messs_box(_t("错误"), _t("用户Meta不存在!更新失败!"));
                    reject();
                }else if(res.code == 1){
                    delete_block(hash, mask, res.loc).then(() => {
                        resolve();
                    })
                }
            }
        })
    })
}
async function traver_remove(mask, method, header, downpath="/downloads"){
    return new Promise(async resolve => {
        add_runinf("method" + method + " " + header + " to path: " + downpath)
        let files = Module.FS.readdir(downpath);
        for(let i = 0;i<files.length;i++){
            if(files[i] != ".." && files[i] != "."){
                let hash = files[i].substring(5, 69);
                await transe_remove(hash, mask);
            }
        }
        if(method == "delete" || method == "multi-delete"){
            for(let i = 0;i<struction.fs.length;i++){
                if(struction.fs[i].first == header){
                    struction.size -= struction.fs[i].size;
                    add_runinf("deleting " + i + " from STRUCTION...");
                    struction.fs.splice(i, 1);
                    break;
                }
            }
        }
        document.getElementById("loader-inf").innerText = _t("正在重载用户Meta... ...");
        if(method == "delete" || method == "multi-delete"){
            redraw_chart(guider.cur);
            document.getElementById("loader-inf").innerText = _t("删除完成!");
            document.getElementById("loader").style.visibility = "hidden";
            let tar = document.getElementById("icon-mode");
            if(tar.className == "show-type selected"){
                build_files_view();
            }else{
                listview();
            }
            if(method == "delete"){
                update_user_meta();
            }
        }else if(method == "download"){
            // Old meta blocks are gone now; a pending password change takes effect here.
            if(pending_user_mask){
                user_mask = pending_user_mask;
                pending_user_mask = null;
            }
            regenerate_user_meta().then(() =>{
                document.getElementById("loader").style.visibility = "hidden";
                if(typeof on_meta_saved === "function"){
                    let done = on_meta_saved;
                    on_meta_saved = null;
                    done();
                }
            })
        }
        resolve();
    })
}
function update_user_meta(){
    document.getElementById("loader").style.visibility = "visible";
    document.getElementById("loader-inf").innerText = _t("正在更新用户Meta... ...");
    $.ajax({
        url: "/checkblock/",
        type: "POST",
        data: {
            "data": JSON.stringify({"block": sm3(struction.username), "code": 1}),
            "csrfmiddlewaretoken": document.getElementsByName("csrfmiddlewaretoken")[0].value,
        },
        success: function (res){
            res = JSON.parse(res);
            console.log(res);
            if(res.code == 0){
                document.getElementById("loader").style.visibility = "hidden";
                add_runinf(_t("用户Meta不存在!更新失败!"));
                set_messs_box(_t("错误"), _t("用户Meta不存在!更新失败!"));
            }else if(res.code == 1){
                let header = sm3(struction.username);
                dire_times[header] = 0;
                get_chain(header, res.loc, user_mask, "download");
            }
        }
    })
}
function rm_file(filehash,filemask,update){
    return new Promise(resolve => {
        $.ajax({
            url: "/checkblock/",
            type: "POST",
            data: {
                "data": JSON.stringify({"block": filehash, "code": 1}),
                "csrfmiddlewaretoken": document.getElementsByName("csrfmiddlewaretoken")[0].value,
            },
            success: async function (res){
                res = JSON.parse(res);
                console.log(res);
                if(res.code == 0){
                    document.getElementById("loader").style.visibility = "hidden";
                    add_runinf(_t("文件Meta不存在!删除失败!"));
                    set_messs_box(_t("错误"), _t("文件Meta不存在!删除失败!"));
                    resolve();
                }else if(res.code == 1){
                    dire_times[filehash] = 0;
                    if(update){
                        await get_chain(filehash, res.loc, filemask, "multi-delete", "./temp_download.dat", "/"+filehash);
                        resolve();
                    }else{
                        await get_chain(filehash, res.loc, filemask, "delete", "./temp_download.dat");
                        resolve();
                    }
                }
            }
        })
    })
}
function rename_item(){
    let id = ren_obj;
    cancle_rename();
    if(id == 0) return;
    let flag = false;
    let item = null;
    let index = -1;
    let newname = document.getElementById("new-name-input").value;
    document.getElementById("loader-inf").innerText = _t("正在进行重命名操作... ...");
    document.getElementById("loader").style.visibility = "visible";
    for(let i = 0;i<struction.fs.length;i++){
        if(id == struction.fs[i].id){
            flag = true;
            item = struction.fs[i];
            index = i;
        }
    }
    if(flag){
        let pass = true;
        let code = 0;
        if(item.name == newname){
            code = 1;
            pass = false;
        }
        for(let i = 0;pass && i<struction.fs.length;i++){
            if(struction.fs[i].father == item.father && struction.fs[i].name == newname && struction.fs[i].type == item.type){
                pass = false;
                code = 2;
            }
        }
        if(pass){
            struction.fs[index].name = newname;
            let tar = document.getElementById("icon-mode");
            if(tar.className == "show-type selected"){
                build_files_view();
            }else{
                listview();
            }
            update_user_meta();
        }else{
            document.getElementById("loader").style.visibility = "hidden";
            add_runinf(_t("当前文件夹该名称已存在相同名称或文件（夹）未更改名称!") + "\ncode:EXISTED-" + code);
            set_messs_box(_t("错误"), _t("当前文件夹该名称已存在相同名称或文件（夹）未更改名称!") + "\ncode:EXISTED-" + code);
        }
    }
    if(!flag){
        document.getElementById("loader").style.visibility = "hidden";
        add_runinf(_t("所操作对象不存在，code: OPR-OBJ_NOT_FOUND-2!"));
        set_messs_box(_t("错误"), _t("所操作对象不存在，code: OPR-OBJ_NOT_FOUND-2!"));
    }
}
function ready_rename(id){
    let item;
    let flag = false;
    for(let i = 0;i<struction.fs.length;i++){
        if(id == struction.fs[i].id){
            item = struction.fs[i];
            flag = true;
            ren_obj = struction.fs[i].id;
        }
    }
    if(flag === true){
        document.getElementById("rename-box").style.visibility = "visible";
        document.getElementById("new-name-input").value = item.name;
    }else{
        add_runinf(_t("所操作对象不存在，code: OPR-OBJ_NOT_FOUND!"));
        set_messs_box(_t("错误"), _t("所操作对象不存在，code: OPR-OBJ_NOT_FOUND!"));
    }
}
function init_rename_box(){
    let outer, buf, temp, cache;
    ren_obj = 0;
    outer = create_div("rename-box", "adder");
    buf = create_div("", "box");
    temp = create_div("", "title");
    i18n_el(temp, "重命名");
    buf.appendChild(temp);
    temp = create_button("new-name-input", "", "", "text");
    i18n_attr(temp, "placeholder", "请输入新名称");
    buf.appendChild(temp);
    temp = create_div("", "buts");
    cache = create_div("change_name_confirm", "bt");
    cache.innerHTML = "<i class=\"fa fa-check\" aria-hidden=\"true\"></i>" + i18n_span("确认");
    cache.addEventListener("click", rename_item);
    temp.appendChild(cache);
    cache = create_div("cancle-rename", "bt");
    cache.innerHTML = "<i class=\"fa fa-times\" aria-hidden=\"true\"></i>" + i18n_span("取消");
    cache.addEventListener("click", cancle_rename);
    temp.appendChild(cache);
    buf.appendChild(temp);
    outer.appendChild(buf);
    outer.style.visibility = "hidden";
    document.body.appendChild(outer);
}
function  cancle_rename(){
    document.getElementById("rename-box").style.visibility = "hidden";
}
function ready_del_file(idn, update=false){
    return new Promise(resolve => {
        let hash = null;
        let mask = null;
        let file = null;
        idn = parseInt(idn);
        for(let i = 0;i<struction.fs.length;i++){
            if(struction.fs[i].id == idn){
                hash = struction.fs[i].first;
                mask = struction.fs[i].mask;
                file = struction.fs[i];
                break;
            }
        }
        if(hash != null && mask != null){
            document.getElementById("loader-inf").innerText = "Deleting file " + file.name + "... ...";
            document.getElementById("loader").style.visibility = "visible";
            rm_file(hash, mask, update).then(() => {
                resolve();
            })
        }else{
            add_runinf("Delete mapping error\nfile ID:"+idn);
            set_messs_box("Error", "Delete mapping error\nfile ID:"+idn);
            resolve();
        }
    })
}
function delete_folder(idn, update=true){
    return new Promise(async resolve => {
        console.log(idn);
        const children = struction.fs.filter(function (item){
            return item.father == idn;
        });
        for(let i = 0;i<children.length;i++){
            if(children[i].type == "D"){
                await delete_folder(children[i].id, false);
            }else{
                try{
                    Module.FS.mkdir("/" + children[i].first);
                }catch(e){
                    console.log(e);
                }
                await ready_del_file(children[i].id, true);
            }
        }
        for(let i = 0;i<struction.fs.length;i++){
            if(struction.fs[i].id == idn){
                struction.fs.splice(i, 1);
            }
        }

        let tar = document.getElementById("icon-mode");
        if(tar.className == "show-type selected"){
            build_files_view();
        }else{
            listview();
        }
        if(update){
            redraw_chart();
            update_user_meta();
            add_runinf(_t("文件夹删除完成!"));
        }
        resolve();
    })
}

