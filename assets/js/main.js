(() => {
  "use strict";

  const body = document.body;
  const header = document.querySelector("[data-header]");
  const nav = document.getElementById("site-nav");
  const navToggle = document.querySelector(".nav-toggle");
  const progress = document.querySelector("[data-progress]");

  /* Мобильное меню */
  const closeNav = () => {
    body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Открыть меню");
    }
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeNav();
    });
  }

  /* Тень шапки и прогресс чтения */
  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      progress.style.width = value + "%";
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Появление блоков */
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* Видео ВКонтакте: плеер подключается по клику */
  document.querySelectorAll("[data-vk-embed]").forEach((button) => {
    button.addEventListener("click", () => {
      const poster = button.closest(".video-poster");
      if (!poster) return;
      const iframe = document.createElement("iframe");
      iframe.src = button.dataset.vkEmbed;
      iframe.title = button.dataset.vkTitle || "Видео проекта";
      iframe.loading = "lazy";
      iframe.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      poster.innerHTML = "";
      poster.appendChild(iframe);
    });
  });

  /* Галерея */
  const lightbox = document.getElementById("lightbox");
  if (lightbox) {
    const lightboxImage = lightbox.querySelector("[data-lightbox-image]");
    const lightboxCaption = lightbox.querySelector("[data-lightbox-caption]");
    const closeButton = lightbox.querySelector(".lightbox-close");

    document.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        if (!lightboxImage) return;
        lightboxImage.src = item.dataset.full || "";
        lightboxImage.alt = item.dataset.caption || "";
        if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || "";
        if (typeof lightbox.showModal === "function") {
          lightbox.showModal();
        }
      });
    });

    const closeLightbox = () => {
      if (typeof lightbox.close === "function") lightbox.close();
    };
    if (closeButton) closeButton.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  /* Кнопки «скопировать ссылку» */
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const original = button.textContent;
      const copyText = button.dataset.copy === "auto" ? window.location.href : button.dataset.copy;
      try {
        await navigator.clipboard.writeText(copyText);
        button.textContent = "Ссылка скопирована";
      } catch (error) {
        button.textContent = "Не удалось скопировать";
      }
      window.setTimeout(() => {
        button.textContent = original;
      }, 2200);
    });
  });

  /* Отзывы: сохраняются локально в браузере */
  const form = document.getElementById("review-form");
  const list = document.querySelector("[data-review-list]");
  const empty = document.querySelector("[data-review-empty]");
  const status = document.querySelector("[data-form-status]");
  const clearButton = document.querySelector("[data-clear-reviews]");
  const mailLink = document.querySelector("[data-review-mail]");
  const storageKey = "opora-reviews-v1";

  const readReviews = () => {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(data) ? data.slice(0, 12) : [];
    } catch (error) {
      return [];
    }
  };

  const writeReviews = (reviews) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(reviews.slice(0, 12)));
    } catch (error) {
      /* Приватный режим может запрещать запись — отзыв всё равно показываем. */
    }
  };

  const formatDate = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  };

  const renderReviews = () => {
    if (!list) return;
    const reviews = readReviews();
    list.innerHTML = "";
    if (!reviews.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    reviews.forEach((review) => {
      const card = document.createElement("article");
      card.className = "review-card";

      const head = document.createElement("div");
      head.className = "review-head";
      const author = document.createElement("span");
      author.className = "review-author";
      author.textContent = review.name || "Гость";
      const date = document.createElement("span");
      date.className = "review-date";
      date.textContent = formatDate(review.date);
      head.append(author, date);

      const text = document.createElement("p");
      text.className = "review-text";
      text.textContent = review.text || "";

      card.append(head, text);
      list.appendChild(card);
    });
  };

  if (form && list) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (status) {
        status.className = "form-status";
        status.textContent = "";
      }

      const nameField = form.elements.namedItem("name");
      const textField = form.elements.namedItem("review");
      const consentField = form.elements.namedItem("consent");
      const name = String(nameField ? nameField.value : "").trim();
      const text = String(textField ? textField.value : "").trim();

      if (name.length < 2) {
        if (status) {
          status.className = "form-status is-error";
          status.textContent = "Напишите имя — хотя бы два символа.";
        }
        if (nameField) nameField.focus();
        return;
      }
      if (text.length < 10) {
        if (status) {
          status.className = "form-status is-error";
          status.textContent = "Расскажите чуть подробнее: минимум 10 символов.";
        }
        if (textField) textField.focus();
        return;
      }
      if (consentField && !consentField.checked) {
        if (status) {
          status.className = "form-status is-error";
          status.textContent = "Нужно согласие на обработку данных.";
        }
        if (consentField) consentField.focus();
        return;
      }

      const review = {
        name,
        text,
        date: new Date().toISOString()
      };
      const reviews = readReviews();
      reviews.unshift(review);
      writeReviews(reviews);
      renderReviews();
      form.reset();

      if (status) {
        status.className = "form-status is-success";
        status.textContent = "Спасибо! Отзыв сохранён и появился ниже.";
      }
      if (mailLink) {
        const subject = encodeURIComponent("Отзыв о проекте «ОПОРА»");
        const bodyText = encodeURIComponent(`${name}\n\n${text}\n\n— отправлено с сайта «ОПОРА»`);
        mailLink.href = `mailto:nataly-ivashkina@ya.ru?subject=${subject}&body=${bodyText}`;
        mailLink.hidden = false;
      }
    });
  }

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      try {
        localStorage.removeItem(storageKey);
      } catch (error) {
        /* ничего */
      }
      renderReviews();
      if (status) {
        status.className = "form-status";
        status.textContent = "Отзывы в этом браузере очищены.";
      }
      if (mailLink) mailLink.hidden = true;
    });
  }

  renderReviews();
})();
