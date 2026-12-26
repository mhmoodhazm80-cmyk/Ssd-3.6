#!/usr/bin/env python3
# Genius Battery Lab v3.6 — Full Smart Battery (0x0B) SMBus Register Dump
import sys
try:
    from smbus2 import SMBus
except ImportError:
    print("Install: pip install smbus2")
    sys.exit(1)

def read_block(bus, addr, cmd):
    try:
        data = bus.read_i2c_block_data(addr, cmd, 16)
        length = data[0] if data and data[0] < 16 else len(data) - 1
        return bytes(data[1:1 + length]).decode("ascii", errors="ignore").strip()
    except Exception:
        return "N/A"

def read_word(bus, addr, cmd):
    try:
        return bus.read_word_data(addr, cmd)
    except Exception:
        return None

BUS = int(sys.argv[1]) if len(sys.argv) > 1 else 0
ADDR = 0x0B
with SMBus(BUS) as bus:
    mfg = read_block(bus, ADDR, 0x20)
    dev = read_block(bus, ADDR, 0x21)
    chem = read_block(bus, ADDR, 0x22)
    serial = read_word(bus, ADDR, 0x1C)
    design_cap = read_word(bus, ADDR, 0x18)
    fcc = read_word(bus, ADDR, 0x10)
    rem_cap = read_word(bus, ADDR, 0x0F)
    design_v = read_word(bus, ADDR, 0x19)
    volt = read_word(bus, ADDR, 0x09)
    curr = read_word(bus, ADDR, 0x0A)
    temp_k = read_word(bus, ADDR, 0x08)
    cyc = read_word(bus, ADDR, 0x17)
    status = read_word(bus, ADDR, 0x16)
    if curr is not None and curr > 32767:
        curr -= 65536
    temp_c = round((temp_k / 10.0) - 273.15, 1) if temp_k else None
    health = round((fcc / design_cap) * 100, 1) if (fcc and design_cap) else 0
    print(f"=== GENIUS BATTERY v3.6 (SMBus {BUS}, Addr 0x0B) ===")
    print(f"Manufacturer: {mfg} | Device: {dev} | Chem: {chem} | Serial: {serial}")
    print(f"Design Cap: {design_cap} mAh | FCC: {fcc} mAh | Remaining: {rem_cap} mAh | Health: {health}%")
    print(f"Design Volt: {design_v} mV | Voltage: {volt} mV | Current: {curr} mA | Temp: {temp_c} C")
    print(f"Cycles: {cyc} | BatteryStatus(0x16): {hex(status) if status is not None else 'N/A'}")
    for i, reg in enumerate((0x3F, 0x3E, 0x3D, 0x3C), start=1):
        cv = read_word(bus, ADDR, reg)
        if cv is not None and 1000 < cv < 5000:
            print(f"  Cell {i}: {cv} mV")
