// Language (English / 中文) and colour theme (dark / light) preferences.
// Loaded in <head> before every other script. UI strings are written in
// Chinese in the code and passed through _t(), which maps them to English
// when the English UI is active. Both choices persist in localStorage.

var HNS_LANG = (function (){
    try{ return localStorage.getItem("hns-lang") === "zh" ? "zh" : "en"; }catch(e){ return "en"; }
})();
var HNS_THEME = (function (){
    try{ return localStorage.getItem("hns-theme") === "light" ? "light" : "dark"; }catch(e){ return "dark"; }
})();
document.documentElement.setAttribute("data-theme", HNS_THEME);
document.documentElement.setAttribute("lang", HNS_LANG === "zh" ? "zh-CN" : "en");

var I18N_ZH = { "LANG_NAME": "中文" };
var I18N_EN = {
    "LANG_NAME": "English",
    // login page
    "海纳存储": "Haina Storage",
    "身份验证": "Sign in",
    "登录以访问你的加密存储": "Access your encrypted vault",
    "用户名": "Username",
    "密码": "Password",
    "密码至少 8 位字符": "At least 8 characters",
    "登录": "Sign in",
    "注册": "Register",
    "正在探测存储节点…": "Probing storage nodes…",
    " 个存储节点在线 · 网络就绪": " storage nodes online · network ready",
    "无法连接存储网络": "Cannot reach the storage network",
    "暂无可用存储节点": "No storage nodes available",
    "切换语言": "Switch language",
    "切换主题": "Switch theme",
    "浅色模式": "Light mode",
    "深色模式": "Dark mode",
    "标题": "Title",
    "身份信息获取中 ... ...": "Fetching identity ... ...",
    // dialogs and messages
    "错误": "Error",
    "错 误": "Error",
    "错误!": "Error",
    "提示": "Notice",
    "确认": "OK",
    "取消": "Cancel",
    "关闭": "Close",
    "文件加密分块失败！错误代码: WASM-0x01": "Failed to encrypt and split the file! Error code: WASM-0x01",
    "密码长度低于8位字符！": "Password is shorter than 8 characters!",
    "两次密码不一致！": "Passwords do not match!",
    "用户已存在！": "User already exists!",
    "用户信息处理中，请稍侯... ...": "Processing account, please wait ... ...",
    "上传数据块": "Uploading block ",
    "至节点": " to node ",
    "传输出错，错误代码REG-0X01": "Transfer failed, error code REG-0X01",
    "数据块": "Block ",
    "上传失败: ": " upload failed: ",
    "传输出错，错误代码UP-0x01": "Transfer failed, error code UP-0x01",
    "发生错误，错误代码: ": "An error occurred, error code: ",
    "请输入用户名！": "Please enter a username!",
    "请输入足够8位长度的密码！": "Please enter a password of at least 8 characters!",
    "正在进行注册信息校验... ...": "Validating registration ... ...",
    "完成注册信息同步，正在进行系统初始化... ...": "Registration synced, initializing ... ...",
    "文件上传完成!": "File upload complete!",
    "竞选新存储节点": "Electing storage node ",
    "中... ...": " ... ...",
    "竞选新存储节点为": "Elected storage node: ",
    "欢迎使用海纳存储！": "Welcome to Haina Storage!",
    " 用户名 ": "Username",
    " 密 码 ": "Password",
    "确认密码": "Confirm",
    "请输入用户名后再继续操作！": "Please enter your username to continue!",
    "请输入密码后再继续操作！": "Please enter your password to continue!",
    "密码长度需要8位字符，请检查！": "The password must be at least 8 characters!",
    "正在获取身份信息... ...": "Fetching identity ... ...",
    "该用户不存在!": "This user does not exist!",
    "正在解析数据存储结构... ...": "Resolving storage structure ... ...",
    "正在下载文件": "Downloading ",
    "数据链重构或解密失败！错误代码: 0x01REB": "Failed to rebuild or decrypt the data chain! Error code: 0x01REB",
    "文件校验失败，数据已损坏！错误代码: 0x02SM3": "Integrity check failed, the data is corrupted! Error code: 0x02SM3",
    "数据块获取失败: ": "Failed to fetch block: ",
    "数据块不存在": "block not found",
    "数据链获取失败，请检查网络或节点状态！": "Failed to fetch the data chain. Please check the network and node status!",
    "正在下载数据块": "Downloading block ",
    "下载完成!": " downloaded!",
    "确定退出系统？": "Sign out now?",
    "请输入文件夹名": "Folder name",
    "未输入文件夹名称!": "Please enter a folder name!",
    "非法文件夹名称!": "Invalid folder name!",
    "当前路径已存在该文件夹!": "A folder with this name already exists here!",
    "用户 Meta 解析完成，欢迎回来 {0}": "User meta loaded, welcome back {0}",
    "数据加密中... ...": "Encrypting ... ...",
    "未选择任何文件": "No files selected",
    "请勿刷新！正在上传数据... ...": "Do not refresh! Uploading ... ...",
    "请勿刷新！正在上传数据... ...\n已完成": "Do not refresh! Uploading ... ...\n",
    "%, 请稍候... ...": "% complete, please wait ... ...",
    "Meta映射出错!": "Meta mapping error!",
    "删除成功!": " deleted!",
    "删除失败!": " delete failed!",
    "正在重载用户Meta... ...": "Reloading user meta ... ...",
    "用户Meta不存在!更新失败!": "User meta not found! Update failed!",
    "删除完成!": "Deleted!",
    "正在更新用户Meta... ...": "Updating user meta ... ...",
    "文件Meta不存在!删除失败!": "File meta not found! Delete failed!",
    "正在进行重命名操作... ...": "Renaming ... ...",
    "当前文件夹该名称已存在相同名称或文件（夹）未更改名称!": "An item with this name already exists here, or the name is unchanged!",
    "所操作对象不存在，code: OPR-OBJ_NOT_FOUND-2!": "The item no longer exists, code: OPR-OBJ_NOT_FOUND-2!",
    "所操作对象不存在，code: OPR-OBJ_NOT_FOUND!": "The item no longer exists, code: OPR-OBJ_NOT_FOUND!",
    "文件夹删除完成!": "Folder deleted!",
    // desktop
    "{0} 个存储节点在线": "{0} storage nodes online",
    "SM4-CTR 端到端加密": "SM4-CTR end-to-end encryption",
    "搜索": "Search",
    "设置": "Settings",
    "退出": "Sign out",
    "运行消息": "Activity log",
    "> 系统就绪，等待任务…": "> System ready, waiting for tasks…",
    "我的文件": "My files",
    "图标": "Grid",
    "列表": "List",
    "根目录": "Root",
    "容量分布": "Storage usage",
    "当前文件夹": "Current folder",
    "已用容量": "Used",
    " 项占用空间": " items using space",
    "其他": "Other",
    "空": "Empty",
    "{0} 个文件夹 · {1} 个文件": "Folders: {0} · Files: {1}",
    " 个文件": " files",
    "新建 / 上传": "New / Upload",
    "请选择操作": "Choose an action",
    "上传文件": "Upload files",
    "新建文件夹": "New folder",
    "确认上传": "Upload",
    "点击选择，或将文件拖拽到此处\n文件将在本地加密、分块后分发到存储节点": "Click to choose files, or drop them here\nFiles are encrypted and split locally, then spread across storage nodes",
    "重命名": "Rename",
    "请输入新名称": "New name",
    "名称": "Name",
    "修改时间": "Modified",
    "大小": "Size",
    "操作": "Actions",
    "打开": "Open",
    "删除": "Delete",
    "下载": "Download",
    "（双击下载）": " (double-click to download)",
    "搜索文件": "Search files",
    "请输入文件名: ": "File name:",
    "文件或文件夹名称": "File or folder name",
    "输入关键字即可实时搜索": "Start typing to search",
    "未找到包含「": "No files or folders matching “",
    "」的文件或文件夹": "”",
    "设置中心：用户管理、存储管理、User Meta": "Settings: account, storage and user meta",
    // context menu, modals
    "内容": "Content",
    "已复制到剪贴板": " copied to clipboard",
    "关闭 (Esc)": "Close (Esc)",
    "双击": "Double-click",
    "单击": "Click",
    "复制 SM3 指纹": "Copy SM3 fingerprint",
    "SM3 指纹": "SM3 fingerprint",
    "属性": "Properties",
    "删除文件": "Delete file",
    "删除文件夹": "Delete folder",
    "确定删除「": "Delete “",
    "」？\n其所有数据块将从存储节点上移除，无法恢复。": "”?\nAll of its blocks will be removed from the storage nodes. This cannot be undone.",
    "确定删除文件夹「": "Delete folder “",
    "」？": "”?",
    "\n其中的 ": "\nIts ",
    " 项内容会一并删除，无法恢复。": " items will be deleted as well. This cannot be undone.",
    "切换为图标视图": "Switch to grid view",
    "切换为列表视图": "Switch to list view",
    "刷新": "Refresh",
    "返回上一级": "Up one level",
    "设置中心": "Settings",
    "复制": "Copy",
    "文件夹属性": "Folder properties",
    "文件属性": "File properties",
    "类型": "Type",
    "文件夹": "Folders",
    "文件": "Files",
    "加密文件 (SM4-CTR)": "Encrypted file (SM4-CTR)",
    "（": " (",
    " 字节）": " bytes)",
    "对象 ID": "Object ID",
    "包含": "Contains",
    " 个文件夹，": " folders, ",
    "首数据块": "First block",
    "首块所在节点": "First block node",
    // settings
    "用户管理": "Account",
    "存储管理": "Storage",
    "已登录 · 数据仅在本地浏览器中解密": "Signed in · data is decrypted only in this browser",
    "退出登录": "Sign out",
    "确定退出系统？本地缓存的解密数据将被清除。": "Sign out now? Decrypted data cached in this browser will be cleared.",
    "账户标识": "Account identity",
    "用户名的 SM3 即用户 Meta 数据链的入口块，存储节点只能看到这个哈希。": "The SM3 of your username is the entry block of your user meta chain. Storage nodes only ever see this hash.",
    "Meta 入口块": "Meta entry block",
    "Meta 所在节点": "Meta node",
    "查询中…": "Looking up…",
    "未找到": "Not found",
    "查询失败": "Lookup failed",
    "修改密码": "Change password",
    "密码派生出用户 Meta 的加密掩码。修改后会用新密码重新加密并上传 Meta，旧的 Meta 数据块会被删除。过程中请勿刷新或关闭页面。": "Your password derives the mask that encrypts your user meta. Changing it re-encrypts and re-uploads the meta with the new password and deletes the old meta blocks. Do not refresh or close the page while this runs.",
    "当前密码": "Current password",
    "新密码（至少 8 位）": "New password (8+ characters)",
    "确认新密码": "Confirm new password",
    "更新密码": "Update password",
    "当前密码不正确": "The current password is incorrect",
    "新密码至少需要 8 位字符": "The new password needs at least 8 characters",
    "两次输入的新密码不一致": "The new passwords do not match",
    "新密码不能与当前密码相同": "The new password must differ from the current one",
    "有任务正在进行，请稍后再试": "A task is running, please try again later",
    "将使用新密码重新加密并上传用户 Meta。\n完成前请勿刷新或关闭页面，确定继续？": "Your user meta will be re-encrypted with the new password and uploaded again.\nDo not refresh or close the page until it finishes. Continue?",
    "开始更新": "Start",
    "正在使用新密码重新加密用户 Meta... ...": "Re-encrypting user meta with the new password ... ...",
    "开始修改密码，重新加密用户 Meta": "Changing password, re-encrypting user meta",
    "密码修改完成，用户 Meta 已使用新密码重新加密": "Password changed, user meta re-encrypted with the new password",
    "密码已更新，下次请使用新密码登录": "Password updated. Use the new password next time you sign in",
    "无法连接存储网络，密码未修改。": "Cannot reach the storage network. The password was not changed.",
    "存储节点": "Storage nodes",
    "在线节点": "Online",
    "加密文件": "Encrypted files",
    "文件被切分为数据块后分散存放在以下节点。延迟为浏览器直连各节点的往返时间。": "Files are split into blocks and spread across these nodes. Latency is the round trip from this browser to each node.",
    "重新检测": "Re-check",
    "节点": "Node",
    "状态": "Status",
    "延迟": "Latency",
    "首块文件数": "First blocks",
    "检测中": "Checking",
    "当前": "this node",
    "在线": "Online",
    "离线": "Offline",
    "超时": "Timeout",
    "本地缓存": "Local cache",
    "加密、分块和下载过程中产生的临时文件，保存在浏览器内存里，刷新页面后也会清空。": "Temporary files from encryption, splitting and downloads. They live in browser memory and are also cleared when the page reloads.",
    " 个临时文件，共 ": " temporary files, ",
    "清理缓存": "Clear cache",
    "有任务正在进行，请稍后再清理": "A task is running, clear the cache later",
    "已清理本地缓存 ": "Cleared local cache: ",
    "已清理 ": "Cleared ",
    " 个临时文件": " temporary files",
    "条目": "Entries",
    "ID 计数": "ID counter",
    "Meta 大小": "Meta size",
    "登录后在本地解密得到的目录结构与文件索引。mask 是解开文件数据链所需的掩码，默认隐藏。": "The folder tree and file index decrypted locally after sign-in. A mask unlocks a file's data chain and is hidden by default.",
    "显示 mask": "Show masks",
    "导出 JSON": "Export JSON",
    "•••• 已隐藏 (": "•••• hidden (",
    " 位) ••••": " chars) ••••"
};

// Translate a Chinese source string; {0}, {1}… are filled from args.
function _t(key, args){
    let text = key;
    if(HNS_LANG === "en" && Object.prototype.hasOwnProperty.call(I18N_EN, key)) text = I18N_EN[key];
    else if(HNS_LANG === "zh" && Object.prototype.hasOwnProperty.call(I18N_ZH, key)) text = I18N_ZH[key];
    if(args) text = text.replace(/\{(\d+)\}/g, function (m, i){ return args[i] !== undefined ? args[i] : m; });
    return text;
}
function i18n_esc(text){
    return String(text).replace(/[&<>"']/g, function (c){
        return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c];
    });
}
// A span that re-translates itself when the language changes.
function i18n_span(key, args){
    return "<span data-i18n=\"" + i18n_esc(key) + "\"" + (args ? " data-i18n-args=\"" + i18n_esc(JSON.stringify(args)) + "\"" : "") + ">"
        + i18n_esc(_t(key, args)) + "</span>";
}
function i18n_el(el, key, args){
    el.setAttribute("data-i18n", key);
    if(args) el.setAttribute("data-i18n-args", JSON.stringify(args));
    el.innerText = _t(key, args);
    return el;
}
// Translated attribute (placeholder, title, data-*), kept live the same way.
function i18n_attr(el, attr, key){
    let map = {};
    try{ map = JSON.parse(el.getAttribute("data-i18n-attr") || "{}"); }catch(e){}
    map[attr] = key;
    el.setAttribute("data-i18n-attr", JSON.stringify(map));
    el.setAttribute(attr, _t(key));
    return el;
}
function apply_i18n(root){
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach(function (el){
        let args = el.getAttribute("data-i18n-args");
        el.innerText = _t(el.getAttribute("data-i18n"), args ? JSON.parse(args) : null);
    });
    root.querySelectorAll("[data-i18n-attr]").forEach(function (el){
        let map = JSON.parse(el.getAttribute("data-i18n-attr"));
        Object.keys(map).forEach(function (a){ el.setAttribute(a, _t(map[a])); });
    });
}

// Code that renders content dynamically registers a hook to redraw it.
var i18n_hooks = [];
function set_lang(lang){
    if(lang !== "zh" && lang !== "en") return;
    HNS_LANG = lang;
    try{ localStorage.setItem("hns-lang", lang); }catch(e){}
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    apply_i18n(document);
    i18n_hooks.forEach(function (fn){ try{ fn(lang); }catch(e){ console.log("i18n hook", e); } });
}
var theme_hooks = [];
function set_theme(theme){
    if(theme !== "dark" && theme !== "light") return;
    HNS_THEME = theme;
    try{ localStorage.setItem("hns-theme", theme); }catch(e){}
    document.documentElement.setAttribute("data-theme", theme);
    sync_theme_buttons();
    theme_hooks.forEach(function (fn){ try{ fn(theme); }catch(e){ console.log("theme hook", e); } });
}
function toggle_theme(){ set_theme(HNS_THEME === "dark" ? "light" : "dark"); }
// Theme buttons show the mode you switch TO (sun in dark mode, moon in light).
function sync_theme_buttons(){
    document.querySelectorAll(".theme-bt").forEach(function (b){
        let icon = b.querySelector(".fa");
        if(icon) icon.className = "fa " + (HNS_THEME === "dark" ? "fa-sun-o" : "fa-moon-o");
        i18n_attr(b, "title", HNS_THEME === "dark" ? "浅色模式" : "深色模式");
    });
}
document.addEventListener("DOMContentLoaded", function (){ apply_i18n(document); sync_theme_buttons(); });
