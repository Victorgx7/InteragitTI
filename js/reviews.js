(() => {
  const section = document.querySelector("#avaliacoes");
  if (!section) return;

  const track = section.querySelector("[data-reviews-track]");
  const status = section.querySelector("[data-reviews-status]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let autoplay;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[character]);
  const card = (review) => `<article class="review-card"><div class="review-card-top"><span class="review-avatar">${review.profilePhoto ? `<img src="${escapeHtml(review.profilePhoto)}" alt="" loading="lazy">` : escapeHtml((review.author || "C").charAt(0))}</span><div><strong>${escapeHtml(review.author || "Cliente")}</strong><span class="review-time">${escapeHtml(review.relativeTime || "Avaliação no Google")}</span></div><span class="review-stars" aria-label="${review.rating} de 5 estrelas">★★★★★</span></div><p>${escapeHtml(review.text)}</p></article>`;
  const networkFallback = [
    "Atendimento e prestação de serviço Top!!! De confiança!!!",
    "Serviço exemplar, qualidade superior no atendimento e profissionalismo, preço Justo e muito competente, super recomendo!!",
    "Serviço excelente! Evandro e equipe são rápidos e prestativos. Sanaram todas as minhas dúvidas.",
  ].map((text) => ({ author: "Cliente InteragiTI", rating: 5, text, relativeTime: "Depoimento de cliente", profilePhoto: "" }));
  const move = (direction) => {
    const cards = track.children;
    if (!cards.length) return;
    index = (index + direction + cards.length) % cards.length;
    track.style.transform = `translateX(-${index * 100}%)`;
  };
  const startAutoplay = () => {
    if (!reduceMotion && track.children.length > 1) autoplay = window.setInterval(() => move(1), 6500);
  };
  const pauseAutoplay = () => window.clearInterval(autoplay);

  section.querySelector("[data-reviews-prev]")?.addEventListener("click", () => move(-1));
  section.querySelector("[data-reviews-next]")?.addEventListener("click", () => move(1));
  section.addEventListener("mouseenter", pauseAutoplay);
  section.addEventListener("mouseleave", startAutoplay);
  let startX = 0;
  track.addEventListener("touchstart", (event) => { startX = event.touches[0].clientX; pauseAutoplay(); }, { passive: true });
  track.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
    startAutoplay();
  }, { passive: true });

  fetch("api/reviews.php", { headers: { Accept: "application/json" } })
    .then((response) => { if (!response.ok) throw new Error("reviews unavailable"); return response.json(); })
    .then((data) => {
      if (!Array.isArray(data.reviews) || !data.reviews.length) throw new Error("empty reviews");
      track.innerHTML = data.reviews.map(card).join("");
      section.querySelector("[data-rating]").textContent = Number(data.rating || 0).toFixed(1);
      section.querySelector("[data-total]").textContent = `${data.total || 0} avaliações`;
      status.textContent = "Avaliações verificadas no Google";
      startAutoplay();
    })
    .catch(() => {
      track.innerHTML = networkFallback.map(card).join("");
      section.querySelector("[data-rating]").textContent = "5.0";
      section.querySelector("[data-total]").textContent = "30 avaliações";
      status.textContent = "Depoimentos de clientes";
      startAutoplay();
    });
})();