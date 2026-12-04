export function splitStudyPaths(paths) {
  if (!Array.isArray(paths) || paths.length === 0) {
    return { firstPath: null, morePaths: [] };
  }

  const [firstPath, ...morePaths] = paths;
  return { firstPath, morePaths };
}
