// Copyright (c) Holly Stubbs (tgpholly) - Licensed under MIT
// Check LICENSE in repository root for more information.

const VARINT_MAX_BYTES = 5;

export default class ReaderBase {
	public buffer:Buffer;
	public offset:number;

	public constructor(buffer:Buffer) {
		this.buffer = buffer;
		this.offset = 0;
	}

	public get readOffset() {
		return this.offset;
	}

	public get length() {
		return this.buffer.length;
	}

	protected checkStringLength(length:number) {
		if (length < 0) {
			throw new RangeError(`String length cannot be negative. Received ${length} at offset ${this.offset}`);
		}
	}

	public readBuffer(bytes:number) {
		if (!Number.isInteger(bytes) || bytes < 0 || this.offset + bytes > this.buffer.length) {
			throw new RangeError(`Cannot read ${bytes} bytes at offset ${this.offset}, the buffer is ${this.buffer.length} bytes`);
		}

		const value = this.buffer.subarray(this.offset, this.offset + bytes);
		this.offset += bytes;
		return value;
	}

	// NOTE: This has to be a copy as the subarray is only cropped & offset
	//		 Realistically this is what we want anyway.
	public readUint8Array(bytes:number) {
		return new Uint8Array(this.readBuffer(bytes));
	}

	public readByte() {
		const value = this.buffer.readInt8(this.offset);
		this.offset++;
		return value;
	}

	public readUByte() {
		const value = this.buffer.readUInt8(this.offset);
		this.offset++;
		return value;
	}

	public readBool() {
		return Boolean(this.readUByte());
	}

	public readUShortString() {
		return this.readBytesAsString(this.readUByte());
	}

	public readShortString() {
		const length = this.readByte();
		this.checkStringLength(length);

		return this.readBytesAsString(length);
	}

	public readBytesAsString(bytesToRead:number) {
		let text = "";

		for (let i = 0; i < bytesToRead; i++) {
			text += String.fromCharCode(this.readUByte());
		}

		return text;
	}

	public readVarint() {
		let value = 0;

		for (let i = 0; i < VARINT_MAX_BYTES; i++) {
			const byte = this.readUByte();
			value |= (byte & 0x7F) << (i * 7);
			if (!(byte & 0x80)) {
				return value;
			}
		}

		throw new RangeError(`Varint is longer than ${VARINT_MAX_BYTES} bytes at offset ${this.offset}`);
	}
}