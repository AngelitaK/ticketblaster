USE ticketblaster;

INSERT INTO roles (name) VALUES
('ADMIN'),
('USER');

INSERT INTO users (stripe_id, name, email, image_url)
VALUES
    ('acct_1OwhYzE48fSaRjF6', 'John Doe', 'john@example.com', 'https://example.com/john.jpg'),
    ('acct_1OyAD9E9O8UMGA0s', 'Jane Smith', 'jane@example.com', 'https://example.com/jane.jpg'),
    ('', 'Alice Johnson', 'alice@example.com', 'https://example.com/alice.jpg'),
    ('', 'Bob Brown', 'bob@example.com', 'https://example.com/bob.jpg'),
    ('', 'Emma Wilson', 'emma@example.com', 'https://example.com/emma.jpg'),
    ('', 'Michael Davis', 'michael@example.com', 'https://example.com/michael.jpg'),
    ('', 'Sophia Lee', 'sophia@example.com', 'https://example.com/sophia.jpg'),
    ('', 'David Clark', 'david@example.com', 'https://example.com/david.jpg'),
    ('', 'Olivia Martinez', 'olivia@example.com', 'https://example.com/olivia.jpg'),
    ('', 'James Taylor', 'james@example.com', 'https://example.com/james.jpg');
    
INSERT INTO paymentinfo (buyer_account_id, seller_stripe_id, amount, `purchase_type`, `status`)
VALUES
    (1, "acct_1OwhYzE48fSaRjF6", 280.00, "C2C", "Succeeded"),
    (2, "acct_1OwhYzE48fSaRjF6", 50.00, "C2C", "Succeeded"),
    (3, "acct_1OyAD9E9O8UMGA0s", 100, "C2C", "Succeeded"),
	(4, "", 120.00, "B2C", "Succeeded"),
	(5, "", 85.75, "B2C", "Succeeded");
--     (6, 106, 55.50),
--     (7, 107, 90.25),
--     (8, 108, 70.00),
--     (9, 109, 40.25),
--     (10, 110, 95.75),
--     (11, 111, 110.50),
--     (12, 112, 65.25),
--     (13, 113, 75.00);