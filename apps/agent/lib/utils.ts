function decodePath(path: string) {
  const decoded = path.replace(/\\([0-7]{3})/g, (_, octal) =>
    String.fromCharCode(parseInt(octal, 8)),
  );

  return decoded;
}

async function transaction<TData>(
  work: (undo: (step: () => Promise<unknown>) => void) => Promise<TData>,
): Promise<TData> {
  const steps: Array<() => Promise<unknown>> = [];

  try {
    return await work((step) => steps.push(step));
  } catch (error) {
    for (const step of steps.reverse()) {
      try {
        await step();
      } catch (error) {
        /* keep unwinding; the original error is what matters */
      }
    }

    throw error;
  }
}

export { decodePath, transaction };
