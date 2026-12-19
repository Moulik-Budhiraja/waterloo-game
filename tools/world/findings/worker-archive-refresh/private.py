"""Read APFS private bytes per path with Darwin getattrlist (sys/attr.h)."""
import ctypes
import os
import sys

libc = ctypes.CDLL(None, use_errno=True)
# bitmapcount + reserved, common, volume, directory, file, ATTR_CMNEXT_PRIVATESIZE
attrs = (ctypes.c_uint32 * 6)(5, 0, 0, 0, 0, 8)
for path in sys.argv[1:]:
    result = ctypes.create_string_buffer(12)  # packed length and off_t
    if libc.getattrlist(os.fsencode(path), attrs, result, 12, 0x20):  # FSOPT_ATTR_CMN_EXTENDED
        raise OSError(ctypes.get_errno(), path)
    if int.from_bytes(result.raw[:4], 'little') != 12:
        raise ValueError('Missing private allocation size')
    print(int.from_bytes(result.raw[4:], 'little'))
