let resizeTimer;
let currentColumnCount = 5;
let cardColumns = [];

function getColumnCount() {
  return window.innerWidth <= 600
    ? 2
    : window.innerWidth <= 1000
    ? 3
    : 5;
}

// 기존 열 배치를 유지하면서 카드 크기만 변경
function resizePreview() {
  const grid = document.querySelector("#masonry-grid");
  if (!grid) return;

  const cards = Array.from(grid.children);
  const gap = 20;

  const columnWidth =
    (grid.clientWidth - gap * (currentColumnCount - 1)) /
    currentColumnCount;

  cards.forEach((card, index) => {
    const column = cardColumns[index] ?? 0;

    card.style.width = `${columnWidth}px`;
    card.style.left = `${column * (columnWidth + gap)}px`;
  });
}

// Masonry 전체 재배치
function masonryLayout() {
  const grid = document.querySelector("#masonry-grid");
  if (!grid) return;

  const cards = Array.from(grid.children);
  const columnCount = getColumnCount();
  const gap = 20;

  const columnWidth =
    (grid.clientWidth - gap * (columnCount - 1)) /
    columnCount;

  const columnHeights = Array(columnCount).fill(0);

  grid.style.position = "relative";
  grid.style.display = "block";

  cards.forEach((card) => {
    card.style.position = "absolute";
    card.style.width = `${columnWidth}px`;
  });

  grid.offsetHeight;

  cardColumns = [];

  cards.forEach((card) => {
    const shortestColumn = columnHeights.indexOf(
      Math.min(...columnHeights)
    );

    const cardHeight = card.offsetHeight;

    cardColumns.push(shortestColumn);

    card.style.left =
      `${shortestColumn * (columnWidth + gap)}px`;

    card.style.top =
      `${columnHeights[shortestColumn]}px`;

    columnHeights[shortestColumn] += cardHeight + gap;
  });

  currentColumnCount = columnCount;

  const bottomSpace = window.innerWidth <= 600 ? 60 : 120;

  grid.style.height =
    `${Math.max(...columnHeights) - gap + bottomSpace}px`;
}

// 화면에 들어오는 순서대로 요소 표시
function initReveal() {
  const grid = document.querySelector("#masonry-grid");
  if (!grid) return;

  const cards = Array.from(grid.children);
  const footer = document.querySelector("footer");

  const elements = [...cards];

  if (footer) {
    elements.push(footer);
  }

  elements.forEach((element) => {
    element.classList.add("reveal-pending");
  });

  const observer = new IntersectionObserver(
    (entries) => {
      // 실제 화면에서 위에 있는 요소부터 정렬
      const visibleEntries = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => {
          const topDifference =
            a.boundingClientRect.top - b.boundingClientRect.top;

          return topDifference !== 0
            ? topDifference
            : a.boundingClientRect.left - b.boundingClientRect.left;
        });

      visibleEntries.forEach((entry, index) => {
        const element = entry.target;

        element.style.transitionDelay = `${index * 80}ms`;
        element.classList.remove("reveal-pending");
        element.classList.add("is-revealed");

        observer.unobserve(element);
      });
    },
    {
      threshold: 0.05,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  elements.forEach((element) => {
    observer.observe(element);
  });
}

// 이미지 로딩 완료 후 시작
function initMasonry() {
  const grid = document.querySelector("#masonry-grid");
  if (!grid) return;

  const images = Array.from(grid.querySelectorAll("img"));

  Promise.all(
    images.map((img) => {
      if (img.complete) return Promise.resolve();

      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    })
  ).then(() => {
    masonryLayout();
    initReveal();
  });
}

window.addEventListener("load", initMasonry);

// 브라우저 크기 변경
window.addEventListener("resize", () => {
  const grid = document.querySelector("#masonry-grid");
  if (!grid) return;

  grid.classList.add("is-resizing");
  resizePreview();

  clearTimeout(resizeTimer);

  resizeTimer = setTimeout(() => {
    grid.classList.remove("is-resizing");
    masonryLayout();
  }, 300);
});