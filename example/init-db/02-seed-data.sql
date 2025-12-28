INSERT INTO users (email, password_hash, role, full_name, phone_number) VALUES
-- מדריכות
('hila@instructor.com', 'hashed123', 'instructor', 'הילה כהן', '050-1111111'),
('maya@instructor.com', 'hashed123', 'instructor', 'מאיה לוי', '052-2222222'),
('shira@instructor.com', 'hashed123', 'instructor', 'שירה מזרחי', '054-3333333'),
-- כלות
('noa@bride.com', 'hashed123', 'bride', 'נועה פרידמן', '050-4444444'),
('tal@bride.com', 'hashed123', 'bride', 'טל שקד', '052-5555555'),
('hadar@bride.com', 'hashed123', 'bride', 'הדר סופר', '054-6666666'),
('liam@bride.com', 'hashed123', 'bride', 'ליאם אלון', '050-7777777'),
('idan@bride.com', 'hashed123', 'bride', 'עידן בנאי', '052-8888888');

INSERT INTO instructors (user_id, bio, location, experience_years, learning_paths, image_url) VALUES
(1, 'מדריכה ותיקה עם ניסיון של עשור בהדרכה אשכנזית.', 'תל אביב', 10, '{"אשכנזי", "כללי"}', 'https://picsum.photos/400/400?random=1'),
(2, 'מומחית בהדרכה ספרדית ועדכנית.', 'ירושלים', 5, '{"ספרדי", "מרוקאי"}', 'https://picsum.photos/400/400?random=2'),
(3, 'מדריכה צעירה ואנרגטית, מתמחה במגוון עדות.', 'חיפה', 3, '{"תימני", "ספרדי"}', 'https://picsum.photos/400/400?random=3');

INSERT INTO brides (user_id, wedding_date, selected_instructor_id) VALUES
(4, '2026-06-15', 1), -- נועה בחרה בהילה
(5, '2026-08-20', 2), -- טל בחרה במאיה
(6, '2026-09-01', 3), -- הדר בחרה בשירה
(7, '2026-10-10', 1), -- ליאם בחרה בהילה
(8, '2027-01-05', 2); -- עידן בחר במאיה

INSERT INTO instructor_ratings (instructor_id, bride_id, bride_name, rating_professionalism, rating_availability, rating_attitude, rating_content, rating_satisfaction, review_text) VALUES
(1, 4, 'נועה פרידמן', 5, 5, 5, 5, 5, 'הילה הייתה מדהימה! הדרכה סבלנית ומקצועית.'),
(2, 5, 'טל שקד', 4, 4, 5, 4, 4, 'מאיה נעימה מאוד, קצת קשה לתפוס אותה.'),
(1, 7, 'ליאם אלון', 5, 4, 5, 5, 5, 'הילה מעולה, עזרה לי עם כל שאלה.'),
(3, 6, 'הדר סופר', 5, 5, 5, 5, 5, 'שירה היתה מושלמת! יחס אישי ומחבר.'),
(2, 8, 'עידן בנאי', 3, 4, 3, 4, 3, 'היה בסדר, ציפיתי ליותר דגש על הפרטים.');

INSERT INTO meetings (bride_id, instructor_id, date, time, topic, status) VALUES
(4, 1, '2025-12-20', '19:00:00', 'פגישת היכרות', 'completed'),
(5, 2, '2026-01-05', '10:30:00', 'טקס הפרשת חלה', 'confirmed'),
(6, 3, '2026-02-14', '14:00:00', 'שאלות כלליות', 'pending'),
(7, 1, '2026-03-01', '21:00:00', 'מעקב והכנה לטבילה', 'pending'),
(8, 2, '2026-03-10', '09:00:00', 'פגישה ראשונה', 'canceled');

INSERT INTO messages (bride_id, instructor_id, sender_id, content) VALUES
(4, 1, 4, 'הי הילה, אפשר לקבוע שעה מחר?'),
(4, 1, 1, 'נועה, בשמחה! מתאים לך ב-19:00?'),
(5, 2, 5, 'מאיה, יש לי שאלה לגבי טבילה שנייה.'),
(6, 3, 3, 'היי הדר, רק מוודאת שהפגישה שלנו ב-14:00.'),
(7, 1, 7, 'הילה, אצטרך לבטל את הפגישה הקרובה, מצטערת.');

INSERT INTO Contacts (ContactPhone, ContactName, ContactEmail, ContactDescription) VALUES
('054-9999999', 'דניאל', 'daniel@support.com', 'שאלה לגבי מחירי המנוי.'),
('050-8888888', 'מירב', 'meirav@admin.com', 'בעיה טכנית באתר.'),
('052-7777777', 'יוסי', 'yossi@sales.com', 'בירור לגבי חבילת זהב.'),
('054-6666666', 'אבי', 'avi@info.com', 'משוב כללי על הממשק.'),
('050-5555555', 'שרון', 'sharon@billing.com', 'שאלה לגבי חיוב חודשי.');