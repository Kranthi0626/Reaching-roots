import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from xgboost import XGBClassifier

# 1) SYNTHETIC DATA GENERATION
np.random.seed(0)
N = 2000

# — numeric features —
num_farmers     = np.random.randint(10,   600,   N)            # (1)
n_neigh_vil     = np.random.randint(0,    15,    N)            # (5)
farmers_neigh   = n_neigh_vil * np.random.randint(5,  300,    N)
avg_land_farmer = np.random.uniform(0.5,  7.0,   N)            # (4)
acres_crop      = num_farmers * avg_land_farmer * np.random.uniform(0.5,1.5, N)  # (8)

avail_machines  = np.random.randint(0,    12,    N)            # (5 inverted)

# — categorical / binary —
major_crops     = np.random.choice(
    ['Rice','Wheat','Soybean','Maize','Cotton'], N)            # (2)
n_crops         = np.array([len(c.split(',')) for c in major_crops])  # proxy “many crops”
water_res       = np.random.choice(
    ['Good','Average','Poor'], N, p=[0.5,0.3,0.2])             # (3)
grow_veg        = np.random.choice([0,1], N, p=[0.6,0.4])       # (6)

# assemble DataFrame
df = pd.DataFrame({
    'num_farmers':     num_farmers,
    'n_neigh_vil':     n_neigh_vil,
    'farmers_neigh':   farmers_neigh,
    'avg_land_farmer': avg_land_farmer,
    'acres_crop':      acres_crop,
    'avail_machines':  avail_machines,
    'n_crops':         n_crops,
    'water_res':       water_res,
    'grow_veg':        grow_veg,
})

# 1b) create a “success score” from your rules:
#    + more farmers, + more avg land, + more acres, + more neighbouring density,
#    + n_crops, + grow_veg, + water_res penalty if Poor,
#    – avail_machines (because fewer means more scope)
w = {
    'num_farmers':     0.003,
    'avg_land_farmer': 0.8,
    'acres_crop':      0.0004,
    'n_neigh_vil':     0.05,
    'farmers_neigh':   0.0002,
    'n_crops':         0.3,
    'grow_veg':        0.5,
    'avail_machines': -0.2,
}
score = (
    w['num_farmers']*df.num_farmers +
    w['avg_land_farmer']*df.avg_land_farmer +
    w['acres_crop']*df.acres_crop +
    w['n_neigh_vil']*df.n_neigh_vil +
    w['farmers_neigh']*df.farmers_neigh +
    w['n_crops']*df.n_crops +
    w['grow_veg']*df.grow_veg +
    w['avail_machines']*df.avail_machines +
    # water resource penalty
    df.water_res.map({'Good':0.2, 'Average':0.0, 'Poor':-0.2})
)
# logisticize & threshold
prob = 1/(1+np.exp(- (score - score.mean())/score.std() ))
df['promising'] = (prob > 0.5).astype(int)


# 2) TRAINING
num_feats = [
    'num_farmers','avg_land_farmer','acres_crop',
    'n_neigh_vil','farmers_neigh','avail_machines'
]
cat_feats = ['n_crops','water_res','grow_veg']

preproc = ColumnTransformer([
    ('scale', StandardScaler(), num_feats),
    ('ohe',   OneHotEncoder(),   cat_feats)
])

model = Pipeline([
    ('prep', preproc),
    ('xgb',  XGBClassifier(
        n_estimators=150,
        max_depth=4,
        use_label_encoder=False,
        eval_metric='logloss',
        random_state=0
    ))
])

X = df.drop(columns='promising')
y = df['promising']

X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.2, random_state=0
)
model.fit(X_train, y_train)

print("Validation accuracy:", model.score(X_val, y_val))


# 3) PREDICTION HELPER
def predict_promising(v):
    """
    v: dict with same keys as df.columns except 'promising'
    returns: probability [0–100] that this village is promising
    """
    P = model.predict_proba(pd.DataFrame([v]))[0,1]*100
    return P

# — example —
example = {
    'num_farmers':     10,
    'avg_land_farmer': 0.8,
    'acres_crop':      8,
    'n_neigh_vil':     1,
    'farmers_neigh':   20,
    'avail_machines':  5,
    'n_crops':         1,            # Rice only
    'water_res':       'Poor',
    'grow_veg':        0
}
print(f"Promising chance → {predict_promising(example):.1f}%")