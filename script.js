const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
});

// Collapsible mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

function setMenu(open) {
    if (!menuButton || !mainNav) return;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.querySelector("span").textContent = open ? "−" : "+";
    mainNav.classList.toggle("is-open", open);
}

if (menuButton && mainNav) {
    menuButton.addEventListener("click", () => {
        setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
    mainNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
            setMenu(false);
            menuButton.focus();
        }
    });
    document.addEventListener("click", (event) => {
        if (!event.target.closest(".header-inner")) setMenu(false);
    });
}

// Type a heading once, while reserving the final heading's space.
// Screen readers always get the full, original text.
function typeHeading(heading) {
    if (reducedMotion.matches || heading.dataset.typed) return;
    const source = heading.querySelector("[data-typing-source]");
    const output = heading.querySelector(".typing-output");
    if (!source || !output) return;

    heading.dataset.typed = "true";
    const text = Array.from(source.textContent.trim());
    let index = 0;
    heading.classList.add("is-typing");

    function next() {
        if (reducedMotion.matches || index >= text.length) {
            heading.classList.remove("is-typing");
            return;
        }
        index += 1;
        output.textContent = text.slice(0, index).join("");
        window.setTimeout(next, 62);
    }
    next();
}

document.querySelectorAll(".typing-heading:not([data-type-on-view])").forEach(typeHeading);

if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (entry.target.matches(".typing-heading")) {
                typeHeading(entry.target);
            } else {
                entry.target.classList.add("is-visible");
            }
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    document.querySelectorAll("[data-type-on-view], .reveal").forEach((element) => {
        observer.observe(element);
    });
}

// Update the active navigation item as the visitor moves through the home page.
if (document.body.dataset.page === "home") {
    const sectionLinks = [...document.querySelectorAll("[data-section-link]")];
    const sections = sectionLinks
        .map((link) => document.getElementById(link.dataset.sectionLink))
        .filter(Boolean);

    let scheduled = false;

    function highlightSection() {
        const marker = window.innerHeight * 0.32;
        let active = "";
        sections.forEach((section) => {
            if (section.getBoundingClientRect().top <= marker) active = section.id;
        });

        // Skills and the contact footer aren't part of the primary section links.
        const skills = document.getElementById("skills");
        if (skills && skills.getBoundingClientRect().top <= marker) active = "";

        sectionLinks.forEach((link) => {
            if (link.dataset.sectionLink === active) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
        scheduled = false;
    }

    function queueHighlight() {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(highlightSection);
    }

    window.addEventListener("scroll", queueHighlight, { passive: true });
    window.addEventListener("resize", queueHighlight);
    window.addEventListener("hashchange", queueHighlight);
    highlightSection();
}
