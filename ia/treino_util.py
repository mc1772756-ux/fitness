import numpy as np

def medir(p, y):
    """Acerto, acerto entre os 3 primeiros e F1 médio das classes presentes."""
    p, y = np.asarray(p), np.asarray(y)
    ordem = np.argsort(-p, axis=1)[:, :3]; um = ordem[:, 0]
    f1 = [2 * ((um == c) & (y == c)).sum() / ((um == c).sum() + (y == c).sum()) for c in np.unique(y)]
    return {'fotos': len(y), 'acerto': round(float((um == y).mean()), 3),
            'entre_3': round(float((ordem == y[:, None]).any(1).mean()), 3), 'f1_medio': round(float(np.mean(f1)), 3)}
