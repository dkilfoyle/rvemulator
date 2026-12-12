import { MemoryDevice } from "./memory";
export declare class Ram extends MemoryDevice {
    dataView: DataView;
    constructor(numBytes: number, startAddress: number);
    readInt8(address: number): number;
    readInt16(address: number): number;
    readInt32(address: number): number;
    readUint8(address: number): number;
    readUint16(address: number): number;
    readUint32(address: number): number;
    writeInt8(address: number, value: number): void;
    writeInt16(address: number, value: number): void;
    writeInt32(address: number, value: number): void;
    writeUint8(address: number, value: number): void;
    writeUint16(address: number, value: number): void;
    writeUint32(address: number, value: number): void;
}
