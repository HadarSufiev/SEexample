
CREATE TABLE Contacts (
    ContactNum SERIAL PRIMARY KEY,
    ContactPhone VARCHAR(20),
    ContactName VARCHAR(100),
    ContactEmail VARCHAR(150),
    ContactDescription TEXT
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- In real app, hash this. For demo/seed, can be simple.
    role VARCHAR(20) NOT NULL CHECK (role IN ('bride', 'instructor')),
    full_name VARCHAR(100),
    phone_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE instructors (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    location VARCHAR(100),
    experience_years INTEGER,
    learning_paths TEXT[], -- Array of strings for paths (Ashkenazi, Sefardi...)
    image_url TEXT,
    certificate_url TEXT
);

CREATE TABLE brides (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    wedding_date DATE,
    selected_instructor_id INTEGER REFERENCES instructors(user_id) -- Link to an instructor
);

CREATE TABLE instructor_ratings (
    id SERIAL PRIMARY KEY,
    instructor_id INTEGER REFERENCES instructors(user_id), -- Changed to Integer FK
    bride_id INTEGER REFERENCES brides(user_id),       -- Changed to Integer FK
    bride_name VARCHAR(100), -- Keep for historical/display speed
    rating_professionalism INTEGER,
    rating_availability INTEGER,
    rating_attitude INTEGER,
    rating_content INTEGER,
    rating_satisfaction INTEGER,
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE meetings (
    id SERIAL PRIMARY KEY,
    bride_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    instructor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    time TIME WITHOUT TIME ZONE NOT NULL,
    topic VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'canceled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    bride_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    instructor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    sender_id INTEGER REFERENCES users(id) ON DELETE RESTRICT, -- מי שלח בפועל
    content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);