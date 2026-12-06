const copyrightYear = new Date().getFullYear();

for (const element of document.querySelectorAll("[data-year]")) {
    element.textContent = String(copyrightYear);
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function typeHeading(heading) {
    if (reducedMotion.matches) return;
    const source = heading.querySelector("[data-typing-source]");
    const output = heading.querySelector(".typing-output");
    const characters = Array.from(source.textContent);
    let visibleCount = 0;

    function typeNextCharacter() {
        if (reducedMotion.matches || visibleCount === characters.length) {
            heading.classList.remove("is-typing");
            return;
        }

        visibleCount += 1;
        output.textContent = characters.slice(0, visibleCount).join("");
        window.setTimeout(typeNextCharacter, 64);
    }

    heading.classList.add("is-typing");
    typeNextCharacter();
}

const headingsOnView = document.querySelectorAll(".typing-heading[data-type-on-view]");

if (headingsOnView.length && !reducedMotion.matches && "IntersectionObserver" in window) {
    const observer = new window.IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            typeHeading(entry.target);
        }
    }, { threshold: 0.5 });

    for (const heading of headingsOnView) {
        observer.observe(heading);
    }
}

for (const heading of document.querySelectorAll(".typing-heading:not([data-type-on-view])")) {
    typeHeading(heading);
}
