import { PrivilegedCPU } from "./priviledged_cpu";
import { Memory } from "./devices/memory";
import { Ram } from "./devices/ram";
import { Uart } from "./devices/uart";
import { RegisterSet } from "./registers";

export class Machine {
  cpu: PrivilegedCPU;
  memory: Memory;
  registerSet: RegisterSet;

  constructor() {
    this.memory = new Memory();
    this.memory.addMappedDevice(new Ram(64 * 1024, 0x80000000));
    this.memory.addMappedDevice(new Uart(0x1000));
    this.registerSet = new RegisterSet(32);
    this.cpu = new PrivilegedCPU(this, 0x80000000);
  }

  loadBin(bin: ArrayBuffer) {
    const ram = this.memory.getMappedDevice(0x80000000) as Ram;
    ram.dataView = new DataView(bin);
  }
}

export const machine = new Machine();
