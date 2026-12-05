import { worker } from "shared";
import { Barcode, permute, test } from "./solve";

worker(async (input0, input1) => {
  const code = input0 as Barcode;
  const needle = input1 as string;

  console.log(`permuting (length ${needle.length}) ${needle}...`);
  const permutations = permute(needle.split("") as Barcode);
  console.log(`got ${permutations.length} permutations`);
  for (const permutation of permutations) {
    if (test(code, permutation)) {
      return permutation.length;
    }
  }
});
