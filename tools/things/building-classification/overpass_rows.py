import json
# Overpass writes each complete top-level element beginning in column one.
# Fail closed on a changed layout, truncation or a service remark.
def elements(file):
    with file.open() as stream:
        for line in stream:
            if '"elements": [' in line:
                break
        else:
            raise ValueError('no elements '+str(file))
        buf=[]
        for line in stream:
            if line.startswith('{'):
                assert not buf
                buf.append(line)
            elif buf:
                buf.append(line)
                if line.startswith('}'):
                    yield json.loads(''.join(buf).rstrip().rstrip(','))
                    buf=[]
            elif line.strip()==']':
                assert stream.read().strip()=='}'
                return
            else:
                assert not line.strip()
        raise ValueError('incomplete '+str(file))
