-- Seed data for development

INSERT INTO clients (id, name, email, phone, address) VALUES
  ('11111111-0000-0000-0000-000000000001', 'Alice Johnson', 'alice@example.com', '555-0101', '123 Main St, Springfield'),
  ('11111111-0000-0000-0000-000000000002', 'Bob Martinez', 'bob@example.com', '555-0102', '456 Oak Ave, Shelbyville'),
  ('11111111-0000-0000-0000-000000000003', 'Carol Lee', 'carol@example.com', '555-0103', '789 Pine Rd, Capital City'),
  ('11111111-0000-0000-0000-000000000004', 'David Kim', 'david@example.com', '555-0104', '321 Elm St, Springfield')
ON CONFLICT DO NOTHING;

INSERT INTO services (id, name, description, base_price, duration_minutes) VALUES
  ('22222222-0000-0000-0000-000000000001', 'Consultation', 'Initial business consultation session', 150.00, 60),
  ('22222222-0000-0000-0000-000000000002', 'Web Design', 'Custom website design and development', 1200.00, 480),
  ('22222222-0000-0000-0000-000000000003', 'SEO Audit', 'Comprehensive SEO analysis and report', 350.00, 120),
  ('22222222-0000-0000-0000-000000000004', 'Social Media Setup', 'Social media account setup and strategy', 500.00, 180)
ON CONFLICT DO NOTHING;

INSERT INTO bookings (client_id, service_id, scheduled_at, status, price) VALUES
  ('11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', NOW() - INTERVAL '30 days', 'completed', 150.00),
  ('11111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002', NOW() - INTERVAL '25 days', 'completed', 1200.00),
  ('11111111-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000003', NOW() - INTERVAL '20 days', 'completed', 350.00),
  ('11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000004', NOW() - INTERVAL '15 days', 'completed', 500.00),
  ('11111111-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000001', NOW() - INTERVAL '10 days', 'confirmed', 150.00),
  ('11111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000003', NOW() - INTERVAL '5 days', 'pending', 350.00),
  ('11111111-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000002', NOW() + INTERVAL '5 days', 'confirmed', 1200.00),
  ('11111111-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000004', NOW() + INTERVAL '10 days', 'pending', 500.00);

INSERT INTO invoices (client_id, invoice_number, status, issue_date, due_date, subtotal, tax_rate, notes) VALUES
  ('11111111-0000-0000-0000-000000000001', 'INV-2026-001', 'paid', CURRENT_DATE - 30, CURRENT_DATE - 15, 150.00, 10, 'Consultation fee'),
  ('11111111-0000-0000-0000-000000000002', 'INV-2026-002', 'paid', CURRENT_DATE - 25, CURRENT_DATE - 10, 1200.00, 10, 'Web design project'),
  ('11111111-0000-0000-0000-000000000003', 'INV-2026-003', 'sent', CURRENT_DATE - 20, CURRENT_DATE + 10, 350.00, 10, 'SEO Audit'),
  ('11111111-0000-0000-0000-000000000001', 'INV-2026-004', 'paid', CURRENT_DATE - 15, CURRENT_DATE, 500.00, 10, 'Social media setup'),
  ('11111111-0000-0000-0000-000000000004', 'INV-2026-005', 'sent', CURRENT_DATE - 5, CURRENT_DATE + 25, 150.00, 10, 'Consultation fee'),
  ('11111111-0000-0000-0000-000000000002', 'INV-2026-006', 'draft', CURRENT_DATE, CURRENT_DATE + 30, 350.00, 10, 'SEO Audit'),
  ('11111111-0000-0000-0000-000000000003', 'INV-2026-007', 'overdue', CURRENT_DATE - 45, CURRENT_DATE - 15, 1200.00, 10, 'Web design project');
