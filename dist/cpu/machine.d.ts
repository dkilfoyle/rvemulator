import { CPU } from "./cpu";
import { Memory } from "./devices/memory";
import { RegisterSet } from "./registers";
export declare class Machine {
    cpu: CPU;
    memory: Memory;
    registerSet: RegisterSet;
    constructor();
    loadBin(bin: ArrayBuffer): void;
}
export declare const machine: Machine;
