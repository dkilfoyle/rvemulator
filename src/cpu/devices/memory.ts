export type MemoryDeviceParams = {
  start: number;
  end: number;
  remap?: boolean;
  name?: string;
  machineOnly?: boolean;
};

export class MemoryDevice {
  start: number;
  end: number;
  remap: boolean;
  name?: string;
  machineOnly: boolean;

  constructor(params: MemoryDeviceParams) {
    this.start = params.start;
    this.end = params.end;
    this.remap = params.remap ?? true;
    this.name = params.name;
    this.machineOnly = params.machineOnly ?? false;
  }

  getDeviceAddress(memoryAddress: number) {
    return this.remap ? memoryAddress - this.start : memoryAddress;
  }

  readInt8(address: number): number {
    throw Error(`readInt8 not implemented for device ${this.name}`);
  }
  writeInt8(address: number, value: number) {
    throw Error(`writeInt8 not implemented for device ${this.name}`);
  }
  readUint8(address: number): number {
    throw Error(`readUint8 not implemented for device ${this.name}`);
  }
  writeUint8(address: number, value: number) {
    throw Error(`writeUint8 not implemented for device ${this.name}`);
  }
  readInt16(address: number): number {
    throw Error(`readInt16 not implemented for device ${this.name}`);
  }
  writeInt16(address: number, value: number) {
    throw Error(`writeInt16 not implemented for device ${this.name}`);
  }
  readUint16(address: number): number {
    throw Error(`readUint16 not implemented for device ${this.name}`);
  }
  writeUint16(address: number, value: number) {
    throw Error(`writeUint16 not implemented for device ${this.name}`);
  }
  readInt32(address: number): number {
    throw Error(`readInt32 not implemented for device ${this.name}`);
  }
  writeInt32(address: number, value: number) {
    throw Error(`writeInt32 not implemented for device ${this.name}`);
  }
  readUint32(address: number): number {
    throw Error(`readUint32 not implemented for device ${this.name}`);
  }
  writeUint32(address: number, value: number) {
    throw Error(`writeUint32 not implemented for device ${this.name}`);
  }
}

export class Memory {
  private devices: Array<MemoryDevice>;
  constructor() {
    this.devices = [];
  }

  addMappedDevice(device: MemoryDevice) {
    this.devices.unshift(device);
    return () => {
      this.devices = this.devices.filter((x) => x !== device);
    };
  }

  getMappedDevice(address: number) {
    let region = this.devices.find((r) => address >= r.start && address <= r.end);
    if (!region) {
      throw new Error(`No memory region found for address ${address}`);
    }
    return region;
  }

  readInt16(address: number) {
    const device = this.getMappedDevice(address);
    return device.readInt16(address);
  }
  readUint16(address: number) {
    const device = this.getMappedDevice(address);
    return device.readUint16(address);
  }
  readInt8(address: number) {
    const device = this.getMappedDevice(address);
    return device.readInt8(address);
  }
  readUint8(address: number) {
    const device = this.getMappedDevice(address);
    return device.readUint8(address);
  }
  readInt32(address: number) {
    const device = this.getMappedDevice(address);
    return device.readInt32(address);
  }
  readUint32(address: number) {
    const device = this.getMappedDevice(address);
    return device.readUint32(address);
  }

  writeInt16(address: number, value: number) {
    // TODO: check value in range
    const device = this.getMappedDevice(address);
    return device.writeInt16(address, value);
  }
  writeUint16(address: number, value: number) {
    const device = this.getMappedDevice(address);
    return device.writeUint16(address, value);
  }
  writeInt8(address: number, value: number) {
    const device = this.getMappedDevice(address);
    return device.writeInt8(address, value);
  }
  writeUint8(address: number, value: number) {
    const device = this.getMappedDevice(address);
    return device.writeUint8(address, value);
  }
  writeInt32(address: number, value: number) {
    const device = this.getMappedDevice(address);
    return device.writeInt32(address, value);
  }
  writeUint32(address: number, value: number) {
    const device = this.getMappedDevice(address);
    return device.writeUint32(address, value);
  }
}
