/**
 * Dynamic Authentication Header & Navigation Injector
 * Institute of Archaeology, Pt. Deendayal Upadhyaya Campus, ASI
 * 
 * Injects Login/Logout buttons, user badge, and role-based tabs into standard navigation.
 */
(function() {
  function isHindiPage() {
    return window.location.pathname.includes('/hi/');
  }

  function getBasePrefix() {
    return isHindiPage() ? '../' : '/';
  }

  function formatRoleLabel(role, isHindi) {
    if (isHindi) {
      if (role === 'main_admin') return 'मुख्य प्रशासक';
      if (role === 'administrative') return 'प्रशासनिक';
      if (role === 'academic') return 'शैक्षणिक';
      return role;
    }
    if (role === 'main_admin') return 'Admin';
    if (role === 'administrative') return 'Admin Staff';
    if (role === 'academic') return 'Academic';
    return role;
  }

  async function waitForAuth(maxRetries = 25) {
    for (let i = 0; i < maxRetries; i++) {
      if (window.IoAAuth && typeof window.IoAAuth.getCurrentUser === 'function') {
        return window.IoAAuth;
      }
      await new Promise(r => setTimeout(r, 80));
    }
    return window.IoAAuth || null;
  }

  async function setupAuthHeader() {
    const auth = await waitForAuth();
    if (!auth) return;

    const user = auth.getCurrentUser();
    const isHindi = isHindiPage();
    const prefix = getBasePrefix();

    // 1. Injected Login / User Badge in Top Sovereign Bar
    renderSovereignAuth(user, isHindi, prefix, auth);

    // 2. Injected Role-based Navigation Tabs in Main Nav
    renderNavTabs(user, isHindi, prefix);

    // 3. Injected Role-based Links in Mobile Nav Drawer
    renderMobileNav(user, isHindi, prefix, auth);
  }

  function renderSovereignAuth(user, isHindi, prefix, auth) {
    // Avoid duplicate injection
    if (document.getElementById('ioa-auth-container')) return;

    // Find the right container in sovereign bar (contains search input)
    const searchInput = document.querySelector('header input[type="search"]');
    if (!searchInput) return;

    const searchBox = searchInput.closest('div.relative') || searchInput.parentElement;
    if (!searchBox || !searchBox.parentElement) return;

    const parentBar = searchBox.parentElement;

    const authContainer = document.createElement('div');
    authContainer.id = 'ioa-auth-container';
    authContainer.className = 'flex items-center gap-2';

    if (!user) {
      // Logged out state: Login button
      authContainer.innerHTML = `
        <span class="hidden sm:inline-block opacity-40 text-inverse-on-surface">|</span>
        <a href="${prefix}login.html" class="flex items-center gap-1 px-2 py-0.5 font-label-sm text-label-sm text-inverse-on-surface hover:text-[#fbba6f] transition-colors rounded hover:bg-white/10" title="${isHindi ? 'संस्थागत लॉगिन' : 'Institutional Login'}">
          <span class="material-symbols-outlined text-[15px] text-[#fbba6f]">lock</span>
          <span>${isHindi ? 'लॉगिन' : 'Login'}</span>
        </a>
      `;
    } else {
      // Logged in state: User badge + Logout
      const roleBadge = formatRoleLabel(user.role, isHindi);
      authContainer.innerHTML = `
        <span class="hidden sm:inline-block opacity-40 text-inverse-on-surface">|</span>
        <div class="flex items-center gap-2 font-label-sm text-label-sm">
          <div class="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded text-inverse-on-surface border border-white/20">
            <span class="material-symbols-outlined text-[15px] text-[#fbba6f]">account_circle</span>
            <span class="font-medium text-xs max-w-[130px] sm:max-w-none truncate">${user.name || user.userId}</span>
            <span class="text-[10px] bg-[#8c3b24] text-white px-1.5 py-0.2 rounded-full uppercase tracking-wider ml-1">${roleBadge}</span>
          </div>
          <button id="ioa-header-logout-btn" class="px-2 py-0.5 text-xs text-[#ffb5a0] hover:text-white hover:bg-white/10 rounded transition-colors flex items-center gap-0.5 cursor-pointer" title="${isHindi ? 'लॉगआउट' : 'Logout'}">
            <span class="material-symbols-outlined text-[14px]">logout</span>
            <span class="hidden sm:inline">${isHindi ? 'लॉगआउट' : 'Logout'}</span>
          </button>
        </div>
      `;
    }

    // Insert before the search container
    parentBar.insertBefore(authContainer, searchBox);

    // Logout handler
    const logoutBtn = document.getElementById('ioa-header-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        auth.logout();
        window.location.href = isHindi ? '../index.html' : '/index.html';
      });
    }
  }

  function renderNavTabs(user, isHindi, prefix) {
    if (!user) return;

    // Locate desktop <nav>
    const nav = document.querySelector('header nav.lg\\:flex, header nav');
    if (!nav) return;

    // Remove any previously injected tabs
    const existingDynamic = nav.querySelectorAll('.ioa-dynamic-nav-tab');
    existingDynamic.forEach(el => el.remove());

    const currentPath = window.location.pathname.toLowerCase();

    // Helper to create tab
    function createTab(href, label, icon, id) {
      const a = document.createElement('a');
      a.href = href;
      a.id = id;
      a.className = 'nav-tab-item ioa-dynamic-nav-tab flex items-center gap-1';
      
      const filePart = href.split('/').pop().toLowerCase();
      if (currentPath.endsWith(filePart) || (filePart === 'index.html' && currentPath.endsWith('/'))) {
        a.classList.add('active');
      }

      a.innerHTML = `<span class="material-symbols-outlined text-[16px]">${icon}</span><span>${label}</span>`;
      return a;
    }

    // Tabs for main_admin or administrative
    if (user.role === 'main_admin' || user.role === 'administrative') {
      const createUsersTab = createTab(
        prefix + 'create-users.html',
        isHindi ? 'उपयोगकर्ता' : 'Create Users',
        'person_add',
        'ioa-nav-create-users'
      );
      nav.appendChild(createUsersTab);

      const dashboardUrl = (user.role === 'administrative') 
        ? prefix + 'administrative-portal.html' 
        : prefix + 'create-users.html';

      const dashboardTab = createTab(
        dashboardUrl,
        isHindi ? 'डैशबोर्ड' : 'Dashboard',
        'dashboard',
        'ioa-nav-dashboard'
      );
      nav.appendChild(dashboardTab);
    }

    // Tabs for academic or main_admin
    if (user.role === 'academic' || user.role === 'main_admin') {
      const databaseTab = createTab(
        prefix + 'database.html',
        isHindi ? 'डेटाबेस' : 'Database',
        'database',
        'ioa-nav-database'
      );
      nav.appendChild(databaseTab);
    }
  }

  function renderMobileNav(user, isHindi, prefix, auth) {
    if (!user) return;

    // Delay slightly for mobile-nav.js initialization
    setTimeout(() => {
      const drawerBody = document.querySelector('#mobile-nav-drawer .overflow-y-auto');
      if (!drawerBody || drawerBody.querySelector('.ioa-mobile-auth-section')) return;

      const divider = document.createElement('div');
      divider.className = 'ioa-mobile-auth-section pt-3 mt-3 border-t border-[#dbc1ba]/40';

      const heading = document.createElement('div');
      heading.className = 'px-4 py-1 text-xs uppercase font-bold text-[#8c3b24] tracking-wider';
      heading.textContent = isHindi ? 'पोर्टल एक्सेस' : 'Portal Modules';
      divider.appendChild(heading);

      if (user.role === 'main_admin' || user.role === 'administrative') {
        const createUsersLink = document.createElement('a');
        createUsersLink.href = prefix + 'create-users.html';
        createUsersLink.className = 'mobile-nav-item flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1c1c19] hover:bg-[#f1ede8] hover:text-[#6e2510]';
        createUsersLink.innerHTML = `<span class="material-symbols-outlined text-[20px] text-[#8c3b24]">person_add</span><span>${isHindi ? 'उपयोगकर्ता प्रबंधन' : 'Create Users'}</span>`;
        divider.appendChild(createUsersLink);
      }

      if (user.role === 'academic' || user.role === 'main_admin') {
        const dbLink = document.createElement('a');
        dbLink.href = prefix + 'database.html';
        dbLink.className = 'mobile-nav-item flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1c1c19] hover:bg-[#f1ede8] hover:text-[#6e2510]';
        dbLink.innerHTML = `<span class="material-symbols-outlined text-[20px] text-[#8c3b24]">database</span><span>${isHindi ? 'अकादमिक डेटाबेस' : 'Academic Database'}</span>`;
        divider.appendChild(dbLink);
      }

      // Logout button in mobile drawer
      const logoutBtn = document.createElement('button');
      logoutBtn.className = 'w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 cursor-pointer mt-1';
      logoutBtn.innerHTML = `<span class="material-symbols-outlined text-[20px] text-[#ba1a1a]">logout</span><span>${isHindi ? 'लॉगआउट करें' : 'Logout'}</span>`;
      logoutBtn.addEventListener('click', () => {
        auth.logout();
        window.location.href = isHindi ? '../index.html' : '/index.html';
      });
      divider.appendChild(logoutBtn);

      drawerBody.appendChild(divider);
    }, 250);
  }

  // Run on ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAuthHeader);
  } else {
    setupAuthHeader();
  }
})();
