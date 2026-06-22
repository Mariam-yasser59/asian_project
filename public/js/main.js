document.querySelectorAll("[data-mobile-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector(button.dataset.mobileToggle);
    if (target) {
      target.classList.toggle("is-open");
    }
  });
});
