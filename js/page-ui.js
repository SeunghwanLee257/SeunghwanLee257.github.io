(function(){
  var supported = { ko: true, en: true };
  // English first. The key holds a language the visitor picked (toggle or ?lang=),
  // shared with the playground; a page load by itself stores nothing.
  var LANG_KEY = "walllnut-lang";

  function rememberLanguage(lang){
    try{ localStorage.setItem(LANG_KEY, lang); }catch(e){}
  }

  function getUrlLanguage(){
    var params = new URLSearchParams(window.location.search);
    var lang = params.get("lang");
    return supported[lang] ? lang : null;
  }

  function getStoredLanguage(){
    try{
      var lang = localStorage.getItem(LANG_KEY);
      return supported[lang] ? lang : null;
    }catch(e){
      return null;
    }
  }

  function setAttrCopy(selector, attrName, setter){
    document.querySelectorAll(selector).forEach(function(el){
      var value = el.getAttribute(attrName);
      if(value !== null) setter(el, value);
    });
  }

  function applyLanguage(lang){
    if(!supported[lang]) lang = "en";
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("data-lang", lang);

    document.querySelectorAll("[data-copy-ko][data-copy-en]").forEach(function(el){
      var value = el.getAttribute("data-copy-" + lang);
      if(value !== null) el.innerHTML = value;
    });

    setAttrCopy("[data-placeholder-ko][data-placeholder-en]", "data-placeholder-" + lang, function(el, value){
      el.setAttribute("placeholder", value);
    });

    setAttrCopy("[data-aria-ko][data-aria-en]", "data-aria-" + lang, function(el, value){
      el.setAttribute("aria-label", value);
    });

    document.querySelectorAll(".lang-toggle-btn").forEach(function(btn){
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.dispatchEvent(new CustomEvent("page:language-changed", { detail: { lang: lang } }));
  }

  function initLanguage(){
    var fromUrl = getUrlLanguage();
    if(fromUrl) rememberLanguage(fromUrl);
    var initial = fromUrl || getStoredLanguage() || "en";
    document.querySelectorAll(".lang-toggle-btn").forEach(function(btn){
      btn.addEventListener("click", function(){
        var lang = btn.getAttribute("data-lang");
        if(!supported[lang]) return;
        rememberLanguage(lang);
        applyLanguage(lang);
      });
    });
    applyLanguage(initial);
  }

  function initDropdowns(){
    var nav = document.querySelector(".top nav");
    if(!nav) return;

    function closeOutside(event){
      nav.querySelectorAll("details[open]").forEach(function(group){
        if(!group.contains(event.target)) group.open = false;
      });
    }
    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);

    nav.addEventListener("click", function(event){
      var link = event.target.closest("details a");
      if(link) link.closest("details").open = false;
    });

    nav.addEventListener("keydown", function(event){
      var group = event.target.closest("details[open]");
      if(event.key === "Escape" && group){
        group.open = false;
        group.querySelector("summary").focus();
        event.preventDefault();
      }
    });
  }

  function initSidebar(){
    var sidebar = document.getElementById("sidebarMenu");
    var btn = document.querySelector(".header-menu-btn");
    if(!sidebar || !btn) return;

    function setOpen(open){
      sidebar.classList.toggle("is-open", open);
      sidebar.setAttribute("aria-hidden", open ? "false" : "true");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("sidebar-open", open);
    }

    btn.addEventListener("click", function(event){
      event.stopPropagation();
      setOpen(!sidebar.classList.contains("is-open"));
    });

    sidebar.querySelectorAll("a").forEach(function(link){
      link.addEventListener("click", function(){ setOpen(false); });
    });

    document.addEventListener("keydown", function(event){
      if(event.key === "Escape") setOpen(false);
    });
  }

  document.addEventListener("DOMContentLoaded", function(){
    initLanguage();
    initDropdowns();
    initSidebar();
  });
})();
