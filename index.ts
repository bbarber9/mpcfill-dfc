import { XMLBuilder, XMLParser } from "fast-xml-parser";
import { promises as fs } from "node:fs";
import path from "path";
import { parseArgs } from "util";

async function main() {
  const { values } = parseArgs({
    args: Bun.argv,
    options: {
      rowSize: {
        type: "string",
        default: "3",
      },
    },
    strict: true,
    allowPositionals: true,
  });

  console.log(values);
  let { rowSize: rowSizeStr } = values;
  const rowSize = parseInt(rowSizeStr, 10);
  const inputPath = path.resolve(process.cwd(), "input");
  const outputPath = path.resolve(process.cwd(), "output");
  const inputList = await fs.readdir(inputPath);
  for (const input of inputList) {
    const fileContents = await fs.readFile(path.join(inputPath, input));
    const parsedXml = new XMLParser().parse(fileContents);
    const {
      fronts = { card: [] },
      backs = { card: [] },
      details,
    } = parsedXml.order;
    const frontCards = fronts.card;
    const backCards = backs.card;
    const numCards = details.quantity;
    const slotsToCards = {};
    backCards.forEach((card) => {
      console.info(card.slots);
      // const slots = card.slots.split(",").map((s) => parseInt(s, 10));
      // slots.forEach((slot) => {
      //   slotsToCards[slot] = card;
      // });
    });
    for (let i = 0; i < numCards; i++) {
      const row = Math.floor((i === 0 ? 1 : i) / rowSize);
      const rowOffset = row * rowSize;
      const newIndex = rowSize - 1 - (i % rowSize) + rowOffset;
      frontCards[newIndex] = slotsToCards[i];
      frontCards[newIndex].slots = newIndex;
    }
    parsedXml.order.fronts = { card: frontCards };
    const newXml = new XMLBuilder().build(parsedXml);
    const newFileName = input.slice(0, input.length - 4);
    fs.writeFile(path.join(outputPath, `${newFileName}-backs.xml`), newXml);
  }
}

main();
