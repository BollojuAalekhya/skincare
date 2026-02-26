/* ========================================
   LUMIVERA — Main JavaScript
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ---------- Header Scroll Effect ----------
  const header = document.getElementById("header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 50);
    });
  }

  // ---------- Mobile Menu ----------
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const navOverlay = document.getElementById("navOverlay");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      menuToggle.classList.toggle("active");
      navLinks.classList.toggle("open");
      navOverlay?.classList.toggle("active");
      document.body.style.overflow = navLinks.classList.contains("open")
        ? "hidden"
        : "";
    });

    navOverlay?.addEventListener("click", () => {
      menuToggle.classList.remove("active");
      navLinks.classList.remove("open");
      navOverlay.classList.remove("active");
      document.body.style.overflow = "";
    });

    // Close menu on link click
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.classList.remove("active");
        navLinks.classList.remove("open");
        navOverlay?.classList.remove("active");
        document.body.style.overflow = "";
      });
    });
  }

  // ---------- Scroll Animations (Intersection Observer) ----------
  const animatedElements = document.querySelectorAll(".animate-on-scroll");
  if (animatedElements.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add("visible");
            }, index * 80);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );

    animatedElements.forEach((el) => observer.observe(el));
  }

  // ---------- FAQ Accordion ----------
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (question && answer) {
      question.addEventListener("click", () => {
        const isActive = item.classList.contains("active");
        // Close all
        faqItems.forEach((other) => {
          other.classList.remove("active");
          other.querySelector(".faq-answer").style.maxHeight = "0";
        });
        // Open clicked
        if (!isActive) {
          item.classList.add("active");
          answer.style.maxHeight = answer.scrollHeight + "px";
        }
      });
    }
  });

  // ---------- Product Category Filter ----------
  const pills = document.querySelectorAll(".pill[data-category]");
  const productCards = document.querySelectorAll(
    ".product-card[data-category]",
  );

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const category = pill.dataset.category;

      productCards.forEach((card) => {
        if (category === "all" || card.dataset.category === category) {
          card.style.display = "";
          card.style.animation = "fadeInUp 0.4s ease forwards";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // ---------- Testimonial Carousel ----------
  const carouselTrack = document.querySelector(".testimonial-track");
  const carouselDots = document.querySelectorAll(".carousel-dot");
  let currentSlide = 0;

  function goToSlide(index) {
    const slides = document.querySelectorAll(".testimonial-slide");
    if (slides.length === 0) return;
    currentSlide = index;
    carouselTrack.style.transform = `translateX(-${index * 100}%)`;
    carouselDots.forEach((dot, i) =>
      dot.classList.toggle("active", i === index),
    );
  }

  carouselDots.forEach((dot, i) => {
    dot.addEventListener("click", () => goToSlide(i));
  });

  // Auto-play carousel
  if (carouselTrack) {
    setInterval(() => {
      const slides = document.querySelectorAll(".testimonial-slide");
      if (slides.length > 0) {
        goToSlide((currentSlide + 1) % slides.length);
      }
    }, 5000);
  }

  // ---------- Skin Quiz Logic ----------
  const quizContainer = document.getElementById("quizContainer");
  if (quizContainer) {
    initQuiz();
  }
});

// ========== SKIN QUIZ ==========
function initQuiz() {
  const steps = document.querySelectorAll(".quiz-step");
  const progressBars = document.querySelectorAll(".quiz-progress-bar");
  const resultSection = document.getElementById("quizResult");
  let currentStep = 0;
  const answers = {};

  // Select option
  document.querySelectorAll(".quiz-option").forEach((option) => {
    option.addEventListener("click", () => {
      const step = option.closest(".quiz-step");
      step
        .querySelectorAll(".quiz-option")
        .forEach((o) => o.classList.remove("selected"));
      option.classList.add("selected");
      answers[step.dataset.question] = option.dataset.value;
    });
  });

  // Navigation
  document.querySelectorAll(".quiz-next").forEach((btn) => {
    btn.addEventListener("click", () => {
      const currentStepEl = steps[currentStep];
      const selected = currentStepEl.querySelector(".quiz-option.selected");
      if (!selected) {
        btn.style.animation = "none";
        btn.offsetHeight; // trigger reflow
        btn.style.animation = "shake 0.3s ease";
        return;
      }
      if (currentStep < steps.length - 1) {
        steps[currentStep].classList.remove("active");
        progressBars[currentStep].classList.remove("active");
        progressBars[currentStep].classList.add("completed");
        currentStep++;
        steps[currentStep].classList.add("active");
        progressBars[currentStep].classList.add("active");
      }
    });
  });

  document.querySelectorAll(".quiz-prev").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (currentStep > 0) {
        steps[currentStep].classList.remove("active");
        progressBars[currentStep].classList.remove("active");
        currentStep--;
        steps[currentStep].classList.add("active");
        progressBars[currentStep].classList.remove("completed");
        progressBars[currentStep].classList.add("active");
      }
    });
  });

  // Submit quiz
  document.querySelectorAll(".quiz-submit").forEach((btn) => {
    btn.addEventListener("click", () => {
      const currentStepEl = steps[currentStep];
      const selected = currentStepEl.querySelector(".quiz-option.selected");
      if (!selected) return;

      // Hide all steps
      steps.forEach((s) => s.classList.remove("active"));
      progressBars.forEach((b) => {
        b.classList.remove("active");
        b.classList.add("completed");
      });

      // Generate result
      generateQuizResult(answers);
    });
  });
}

function generateQuizResult(answers) {
  const resultSection = document.getElementById("quizResult");
  if (!resultSection) return;

  // Determine recommendations based on answers
  const skinType = answers.skinType || "normal";
  const concern = answers.concern || "glow";

  const recommendations = {
    products: [],
    routine: "",
    tip: "",
  };

  // Always recommend cleanser
  recommendations.products.push({
    name: "Gentle Glow Cleanser",
    reason: "Perfect for daily cleansing without irritation",
    image: "images/cleanser.png",
    link: "product-cleanser.html",
  });

  // Serum based on concern
  recommendations.products.push({
    name: "Radiance Serum",
    reason:
      concern === "acne"
        ? "Niacinamide targets breakouts and redness"
        : concern === "dullness"
          ? "Vitamin C brightens and evens skin tone"
          : "Hydrating formula that adds instant glow",
    image: "images/serum.png",
    link: "product-serum.html",
  });

  // Moisturizer
  recommendations.products.push({
    name: "Cloud Cream",
    reason:
      skinType === "oily"
        ? "Lightweight gel-cream that won't clog pores"
        : skinType === "dry"
          ? "Deep hydration without feeling heavy"
          : "Balances hydration for comfortable skin",
    image: "images/moisturizer.png",
    link: "product-moisturizer.html",
  });

  // Sunscreen
  recommendations.products.push({
    name: "Aura Shield SPF 50",
    reason: "Daily sun protection is essential for every skin type",
    image: "images/sunscreen.png",
    link: "product-sunscreen.html",
  });

  // Generate tip
  const tips = {
    oily: "Since you have oily skin, stick with lightweight formulas and don't skip moisturizer — it actually helps control oil!",
    dry: "For dry skin, layer your products from thinnest to thickest and give each one a moment to absorb.",
    combo:
      "With combination skin, focus treatment products on your T-zone and use the moisturizer everywhere.",
    sensitive:
      "Sensitive skin loves consistency. Introduce one new product at a time and patch test first!",
    normal:
      "You've got great skin to work with! Keeping a consistent routine will help maintain your natural balance.",
  };

  recommendations.tip = tips[skinType] || tips.normal;

  // Render result
  let productsHTML = recommendations.products
    .map(
      (p) => `
    <a href="${p.link}" class="product-card" style="text-decoration:none;">
      <div class="product-card-image">
        <img src="${p.image}" alt="${p.name}">
      </div>
      <div class="product-card-body">
        <h3>${p.name}</h3>
        <p>${p.reason}</p>
      </div>
    </a>
  `,
    )
    .join("");

  resultSection.innerHTML = `
    <div style="margin-bottom: var(--space-lg);">
      <span style="font-size: 3rem;">🌟</span>
      <h2 style="margin-top: var(--space-sm);">Your Personalized Routine</h2>
      <p style="margin: var(--space-sm) auto; max-width:500px; color: var(--gray-500);">
        Based on your answers, here's the Lumivera routine we recommend for you:
      </p>
    </div>
    <div class="glass-card" style="text-align:left; margin-bottom: var(--space-lg); max-width: 500px; margin-left:auto; margin-right:auto;">
      <p style="font-size: 0.92rem; color: var(--gray-700);">💡 <strong>Pro Tip:</strong> ${recommendations.tip}</p>
    </div>
    <div class="recommended-products">${productsHTML}</div>
    <div style="margin-top: var(--space-xl);">
      <a href="products.html" class="btn btn-primary">Shop All Products</a>
    </div>
  `;
  resultSection.classList.add("active");
}

// Shake animation for button feedback
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }
`;
document.head.appendChild(shakeStyle);
