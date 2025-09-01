import { XMLBuilder, XMLParser } from "fast-xml-parser";
import { promises as fs } from "node:fs";
import path from "path";
import { parseArgs } from "util";
import type { Card, RootXml } from "./types";

function readSlots(slots: string | number): number[] {
  if (typeof slots === "number") {
    return [slots];
  }
  return slots.split(",").map((s) => parseInt(s, 10));
}

function writeSlots(slots: number[]): string | number {
  if (slots.length === 1) {
    return slots[0]!;
  }
  return slots.toSorted((a, b) => a - b).join(",");
}

function frontIndexToBackIndex(frontIndex: number, rowSize: number) {
  const row = Math.floor((frontIndex === 0 ? 1 : frontIndex) / rowSize);
  const rowOffset = row * rowSize;
  return rowSize - 1 - (frontIndex % rowSize) + rowOffset;
}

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

  let { rowSize: rowSizeStr } = values;
  const rowSize = parseInt(rowSizeStr, 10);
  const inputPath = path.resolve(process.cwd(), "input");
  const outputPath = path.resolve(process.cwd(), "output");
  const inputList = await fs.readdir(inputPath);
  for (const input of inputList) {
    const fileContents = await fs.readFile(path.join(inputPath, input));
    const parsedXml = new XMLParser().parse(fileContents) as RootXml;
    console.info(parsedXml);
    const backs = parsedXml.order.backs.card;
    const numCards = parsedXml.order.details.quantity;

    const lowestCardIndexMap = new Map<Card, number>();
    backs.forEach((card: Card) => {
      const slots = readSlots(card.slots);
      const translatedSlots: number[] = [];
      slots.forEach((slot) => {
        const backIndex = frontIndexToBackIndex(slot, rowSize);
        const lowestIndexSoFar = lowestCardIndexMap.get(card) ?? numCards + 1;
        if (backIndex < lowestIndexSoFar) {
          lowestCardIndexMap.set(card, backIndex);
        }
        translatedSlots.push(backIndex);
      });
      card.slots = writeSlots(translatedSlots);
    });

    const sortedCards = [...lowestCardIndexMap.entries()].sort((a, b) => {
      return a[1] - b[1];
    });

    parsedXml.order.fronts.card = sortedCards.map((entry) => entry[0]!);

    const newXml = new XMLBuilder().build(parsedXml);
    const newFileName = input.slice(0, input.length - 4);
    fs.writeFile(path.join(outputPath, `${newFileName}-backs.xml`), newXml);
  }
}

main();
