import { MemoryDevice } from "./memory";
export declare class Uart extends MemoryDevice {
    constructor(address: number);
    writeUint8(address: number, value: number): void;
}
