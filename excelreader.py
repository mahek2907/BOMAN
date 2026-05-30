import pandas as pd
import json

# Load Excel
excel_file = "rainfalldata_self.xlsx"
df = pd.read_excel(excel_file)

data = {}
current_state = None  # remember last valid state

for _, row in df.iterrows():
    state = row["State/UT"]
    district = row["District"]
    rainfall = row["Rainfall_mm"]

    # Update current_state only if a new state is present
    if pd.notna(state):
        current_state = str(state).title().strip()
        # Ensure state exists in dictionary
        if current_state not in data:
            data[current_state] = []

    # Skip if current_state is still None
    if current_state is None:
        continue

    # If district or rainfall is missing, we still want the state to exist
    if pd.isna(district) or pd.isna(rainfall):
        continue  # skip adding district/rainfall but state already exists

    district = str(district).title().strip()

    # Convert rainfall safely
    try:
        rainfall = float(rainfall)
    except (ValueError, TypeError):
        continue

    # Add to dictionary
    data[current_state].append({"district": district, "rainfall_mm": rainfall})

# Save JSON
with open("rainfall_dataset_complete.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"✅ Nested JSON created: {len(data)} states/UTs")
