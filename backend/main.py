from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
import faiss, json, numpy as np, os

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

model = SentenceTransformer("all-MiniLM-L6-v2")

with open(os.path.join(os.path.dirname(__file__), "profiles.json")) as f:
    profiles = json.load(f)

def profile_to_text(p):
    a = p["answers"]
    return (f"{p['name']}, age {p['age']}. "
            f"Personality: {a['personality']}. Interests: {a['interests']}. "
            f"Lifestyle: {a['lifestyle']}. Relationship goal: {a['relationship_goal']}. "
            f"Communication: {a['communication']}. Exercise: {a['exercise']}. "
            f"Diet: {a['diet']}. Travel: {a['travel']}. "
            f"Values: {a['values']}. Fun fact: {a['fun_fact']}.")

profile_texts = [profile_to_text(p) for p in profiles]
embeddings = model.encode(profile_texts, convert_to_numpy=True)
embeddings = embeddings / np.linalg.norm(embeddings, axis=1, keepdims=True)

index = faiss.IndexFlatIP(embeddings.shape[1])
index.add(embeddings.astype(np.float32))

FIELDS = ["personality","interests","lifestyle","relationship_goal",
          "communication","exercise","diet","travel","values","fun_fact"]

def explain_match(query_answers, profile):
    pa = profile["answers"]
    reasons = []
    kw = lambda s: set(w.strip().lower() for w in s.replace(","," ").split())
    for field in FIELDS:
        qv = query_answers.get(field, "").lower()
        pv = pa.get(field, "").lower()
        if not qv or not pv:
            continue
        overlap = kw(qv) & kw(pv)
        overlap -= {"and","or","the","a","an","i","in","on","with","for","of","to","my"}
        if overlap:
            label = field.replace("_"," ").capitalize()
            reasons.append(f"{label}: both share '{', '.join(list(overlap)[:3])}'")
        elif any(w in pv for w in qv.split()):
            label = field.replace("_"," ").capitalize()
            reasons.append(f"{label}: complementary styles")
    if not reasons:
        reasons.append("Strong overall profile similarity based on semantic embedding")
    return "; ".join(reasons[:4])

class MatchRequest(BaseModel):
    answers: dict

@app.post("/match")
def match_profiles(req: MatchRequest):
    query_text = " ".join(f"{k}: {v}" for k, v in req.answers.items() if v)
    q_emb = model.encode([query_text], convert_to_numpy=True)
    q_emb = q_emb / np.linalg.norm(q_emb, axis=1, keepdims=True)
    scores, indices = index.search(q_emb.astype(np.float32), 3)
    results = []
    for score, idx in zip(scores[0], indices[0]):
        p = profiles[int(idx)]
        results.append({
            "profile": p,
            "score": round(float(score) * 100, 1),
            "explanation": explain_match(req.answers, p)
        })
    return {"matches": results}

@app.get("/questions")
def get_questions():
    return {"questions": [
        {"id":"personality",       "label":"How would you describe your personality?",             "placeholder":"e.g. introvert, extrovert, ambivert, shy, bubbly..."},
        {"id":"interests",         "label":"What are your main hobbies and interests?",            "placeholder":"e.g. reading, hiking, cooking, music, gaming..."},
        {"id":"lifestyle",         "label":"Describe your day-to-day lifestyle.",                  "placeholder":"e.g. early riser, minimalist, city lover, homebody..."},
        {"id":"relationship_goal", "label":"What are you looking for in a relationship?",          "placeholder":"e.g. long-term, casual, soulmate, adventure partner..."},
        {"id":"communication",     "label":"How do you prefer to communicate with a partner?",     "placeholder":"e.g. texting, long calls, quality time together..."},
        {"id":"exercise",          "label":"What does your fitness routine look like?",            "placeholder":"e.g. gym, yoga, running, cycling, or none..."},
        {"id":"diet",              "label":"Describe your diet and food preferences.",             "placeholder":"e.g. vegetarian, loves street food, home-cooked meals..."},
        {"id":"travel",            "label":"What kind of travel excites you most?",                "placeholder":"e.g. backpacking, luxury resorts, solo trips, road trips..."},
        {"id":"values",            "label":"What values matter most to you in life?",              "placeholder":"e.g. honesty, ambition, kindness, creativity, stability..."},
        {"id":"fun_fact",          "label":"Share a fun fact or something unique about yourself.", "placeholder":"e.g. I hike every weekend, I write poetry, I rescue animals..."}
    ]}
