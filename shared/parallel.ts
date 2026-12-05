export const parallel = async (inputs: unknown[][], taskFile: string | URL) =>
  Promise.allSettled(
    inputs.map((input) => {
      const { promise, resolve, reject } = Promise.withResolvers();
      const worker = new Worker(taskFile);
      worker.onmessage = (event) => {
        if ("result" in event.data) {
          resolve(event.data.result);
        } else {
          reject(event.data.error);
        }
        worker.terminate();
      };
      worker.postMessage(input);
      return promise;
    })
  );

declare var self: Worker;
export const worker = (fn: (...input: unknown[]) => Promise<unknown>) => {
  if (self == null || Bun.isMainThread) throw "incorrect usage!";
  self.onmessage = (event) => {
    fn(...event.data).then(
      (result) => {
        postMessage({ result });
        process.exit();
      },
      (error) => {
        postMessage({ error });
        process.exit();
      }
    );
  };
};
