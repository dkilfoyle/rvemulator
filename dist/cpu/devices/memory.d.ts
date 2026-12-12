export type MemoryDeviceParams = {
    start: number;
    end: number;
    remap?: boolean;
    name?: string;
    machineOnly?: boolean;
};
export declare class MemoryDevice {
    start: number;
    end: number;
    remap: boolean;
    name?: string;
    machineOnly: boolean;
    constructor(params: MemoryDeviceParams);
    getDeviceAddress(memoryAddress: number): number;
    readInt8(address: number): number;
    writeInt8(address: number, value: number): void;
    readUint8(address: number): number;
    writeUint8(address: number, value: number): void;
    readInt16(address: number): number;
    writeInt16(address: number, value: number): void;
    readUint16(address: number): number;
    writeUint16(address: number, value: number): void;
    readInt32(address: number): number;
    writeInt32(address: number, value: number): void;
    readUint32(address: number): number;
    writeUint32(address: number, value: number): void;
}
export declare class Memory {
    private devices;
    constructor();
    addMappedDevice(device: MemoryDevice): () => void;
    getMappedDevice(address: number): MemoryDevice;
    readInt16(address: number): number;
    readUint16(address: number): number;
    readInt8(address: number): number;
    readUint8(address: number): number;
    readInt32(address: number): number;
    readUint32(address: number): number;
    writeInt16(address: number, value: number): void;
    writeUint16(address: number, value: number): void;
    writeInt8(address: number, value: number): void;
    writeUint8(address: number, value: number): void;
    writeInt32(address: number, value: number): void;
    writeUint32(address: number, value: number): void;
}
