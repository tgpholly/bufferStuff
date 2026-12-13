// Copyright (c) Holly Stubbs (tgpholly) - Licensed under MIT
// Check LICENSE in repository root for more information.

import getBufferClass from "./BufferShim";

const INITIAL_RESIZABLE_CAPACITY = 32;
const JAVA_UTF_MAX_BYTES = 65535;

export default class WriterBase {
	public buffer:Buffer;
	public offset:number;
	public readonly resizable:boolean;

	public constructor(size:number = 0) {
		this.resizable = size === 0;
		this.buffer = getBufferClass().alloc(this.resizable ? INITIAL_RESIZABLE_CAPACITY : size);
		this.offset = 0;
	}

	public get writeOffset() {
		return this.offset;
	}

	public get length() {
		return this.resizable ? this.offset : this.buffer.length;
	}

	public toBuffer() {
		return this.resizable ? this.buffer.subarray(0, this.offset) : this.buffer;
	}

	public toString() {
		return this.toBuffer().toString();
	}

	protected reserve(bytes:number) {
		const required = this.offset + bytes;
		if (required <= this.buffer.length) {
			return;
		}

		if (!this.resizable) {
			throw new RangeError(`Cannot write ${bytes} bytes at offset ${this.offset}, the buffer is ${this.buffer.length} bytes`);
		}

		let capacity = this.buffer.length * 2;
		while (capacity < required) {
			capacity *= 2;
		}

		const grownBuffer = getBufferClass().alloc(capacity);
		grownBuffer.set(this.buffer.subarray(0, this.offset));
		this.buffer = grownBuffer;
	}

	public writeBuffer(buffer:Buffer) {
		this.writeUint8Array(buffer);

		return this;
	}

	public writeUint8Array(array:Uint8Array) {
		this.reserve(array.length);
		this.buffer.set(array, this.offset);
		this.offset += array.length;

		return this;
	}

	public writeByte(value:number) {
		this.reserve(1);
		this.buffer.writeInt8(value, this.offset);
		this.offset++;

		return this;
	}

	public writeUByte(value:number) {
		this.reserve(1);
		this.buffer.writeUInt8(value, this.offset);
		this.offset++;

		return this;
	}

	public writeBool(value:boolean|number) {
		if (typeof(value) === "number") {
			value = Boolean(value);
		}
		this.writeUByte(value ? 1 : 0);

		return this;
	}

	public writeStringAsBytes(text:string) {
		for (let i = 0; i < text.length; i++) {
			this.writeUByte(text.charCodeAt(i));
		}

		return this;
	}

	public writeUShortString(text:string) {
		this.writeUByte(text.length);
		this.writeStringAsBytes(text);

		return this;
	}

	public writeShortString(text:string) {
		this.writeByte(text.length);
		this.writeStringAsBytes(text);

		return this;
	}

	public writeVarint(value:number) {
		if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
			throw new RangeError(`The value of "value" is out of range. It must be >= -2147483648 and <= 2147483647. Received ${value}`);
		}

		let remaining = value >>> 0;
		while (remaining > 0x7F) {
			this.writeUByte((remaining & 0x7F) | 0x80);
			remaining >>>= 7;
		}
		this.writeUByte(remaining);

		return this;
	}

	public writeCString(value:string) {
		this.writeStringAsBytes(value);
		this.writeUByte(0);

		return this;
	}

	public writeJavaUTF(text:string) {
		let byteLength = 0;
		for (let i = 0; i < text.length; i++) {
			byteLength += WriterBase.javaUTFCharLength(text.charCodeAt(i));
		}

		if (byteLength > JAVA_UTF_MAX_BYTES) {
			throw new RangeError(`Encoded string is ${byteLength} bytes, the maximum is ${JAVA_UTF_MAX_BYTES}`);
		}

		this.writeUByte(byteLength >> 8);
		this.writeUByte(byteLength & 0xFF);

		for (let i = 0; i < text.length; i++) {
			const char = text.charCodeAt(i);
			switch (WriterBase.javaUTFCharLength(char)) {
				case 1:
					this.writeUByte(char);
					break;
				case 2:
					this.writeUByte(0xC0 | (char >> 6));
					this.writeUByte(0x80 | (char & 0x3F));
					break;
				case 3:
					this.writeUByte(0xE0 | (char >> 12));
					this.writeUByte(0x80 | ((char >> 6) & 0x3F));
					this.writeUByte(0x80 | (char & 0x3F));
					break;
			}
		}

		return this;
	}

	private static javaUTFCharLength(char:number) {
		if (char >= 0x01 && char <= 0x7F) {
			return 1;
		}
		if (char <= 0x7FF) {
			return 2;
		}
		return 3;
	}
}