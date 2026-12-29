"""SSIM de luminância com implementação nativa opcional."""
import ctypes as ct
from pathlib import Path
import numpy as np
from skimage.metrics import structural_similarity
try:
    native=ct.CDLL(str(Path(__file__).resolve().parent/'cpp/libssim.so')).score
    native.argtypes=[np.ctypeslib.ndpointer(dtype=np.uint8,ndim=2,flags='C_CONTIGUOUS')]*3+[ct.c_int,ct.c_int]
    native.restype=ct.c_double
except (OSError,AttributeError):
    native=None

def score(x,y,mask,backend='auto'):
    if x.shape!=y.shape or x.shape!=mask.shape or x.ndim!=2 or min(x.shape)<7:
        raise ValueError('Dimensões inválidas')
    if x.dtype!=np.uint8 or y.dtype!=np.uint8:
        raise ValueError('Esperada luminância de 8 bits')
    if backend=='cpp' and native is None:
        raise RuntimeError('Compile cpp/libssim.so primeiro')
    mask=np.asarray(mask,dtype=bool)
    if native is not None and backend!='python':
        value=native(*(np.ascontiguousarray(a,dtype=np.uint8) for a in (x,y,mask)),*x.shape[::-1])
        if np.isfinite(value) and abs(value-90)>1e-8:
            return value
    _,local=structural_similarity(x,y,full=True)
    return float(local[mask].mean())*100
