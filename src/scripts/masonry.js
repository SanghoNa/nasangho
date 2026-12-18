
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

  // 실제 카드 높이 계산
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
  });
}

window.addEventListener("load", initMasonry);

// 브라우저 크기 변경
window.addEventListener("resize", () => {
  const grid = document.querySelector("#masonry-grid");
  if (!grid) return;

  // 크기 변경 중에는 기존 열 배치 유지
  grid.classList.add("is-resizing");
  resizePreview();

  clearTimeout(resizeTimer);

  // 크기 변경이 끝나면 전체 재배치
  resizeTimer = setTimeout(() => {
    grid.classList.remove("is-resizing");
    masonryLayout();
  }, 300);
});
