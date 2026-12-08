import { MemoryDevice } from "./memory";

export class Ram extends MemoryDevice {
  dataView: DataView;
  constructor(numBytes: number, startAddress: number) {
    super({
      start: startAddress,
      end: startAddress + numBytes - 1,
      name: "ram",
      remap: true,
    });
    this.dataView = new DataView(new ArrayBuffer(numBytes));
  }

  readInt8(address: number): number {
    return this.dataView.getInt8(this.getDeviceAddress(address));
  }
  readInt16(address: number): number {
    return this.dataView.getInt16(this.getDeviceAddress(address), true);
  }
  readInt32(address: number): number {
    return this.dataView.getInt32(this.getDeviceAddress(address), true);
  }
  readUint8(address: number): number {
    return this.dataView.getUint8(this.getDeviceAddress(address));
  }
  readUint16(address: number): number {
    return this.dataView.getUint16(this.getDeviceAddress(address), true);
  }
  readUint32(address: number): number {
    return this.dataView.getUint32(this.getDeviceAddress(address), true);
  }

  writeInt8(address: number, value: number) {
    this.dataView.setInt8(this.getDeviceAddress(address), value);
  }
  writeInt16(address: number, value: number) {
    this.dataView.setInt16(this.getDeviceAddress(address), value, true);
  }
  writeInt32(address: number, value: number) {
    this.dataView.setInt32(this.getDeviceAddress(address), value, true);
  }
  writeUint8(address: number, value: number) {
    this.dataView.setUint8(this.getDeviceAddress(address), value);
  }
  writeUint16(address: number, value: number) {
    this.dataView.setUint16(this.getDeviceAddress(address), value, true);
  }
  writeUint32(address: number, value: number) {
    this.dataView.setUint32(this.getDeviceAddress(address), value, true);
  }
}
