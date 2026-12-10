export function hasScrolledPastNextSubject(scrollOffset, nextSubjectTopY) {
  return Number.isFinite(scrollOffset)
    && Number.isFinite(nextSubjectTopY)
    && scrollOffset >= 0
    && nextSubjectTopY >= 0
    && scrollOffset >= nextSubjectTopY;
}

export function preserveVisibleContentOffset(scrollOffset, removedContentHeight) {
  const offset = Number.isFinite(scrollOffset) ? Math.max(0, scrollOffset) : 0;
  const removedHeight = Number.isFinite(removedContentHeight) ? Math.max(0, removedContentHeight) : 0;
  return Math.max(0, offset - removedHeight);
}
