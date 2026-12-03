export function getCaretakerPackageId(caretakerProfileId, packageIndex) {
  return `${caretakerProfileId}-package-${packageIndex + 1}`;
}
