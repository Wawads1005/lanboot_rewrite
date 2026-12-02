function decodePath(path: string) {
  return path.replace(/\\([0-7]{3})/g, (_, octal) =>
    String.fromCharCode(parseInt(octal, 8)),
  );
}

export { decodePath };
