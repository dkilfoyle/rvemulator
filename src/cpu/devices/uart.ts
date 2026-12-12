import { MemoryDevice } from "./memory";

export class Uart extends MemoryDevice {
  constructor(address: number) {
    super({
      name: "uart",
      start: address,
      end: address,
      remap: true,
      machineOnly: true,
    });
  }
  writeUint8(address: number, value: number): void {
    console.log("uart out: ", value);
  }
}
