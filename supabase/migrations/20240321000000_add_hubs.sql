-- Create hubs table
CREATE TABLE hubs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  contact_email TEXT,
  contact_phone TEXT,
  website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create hub_admins table for managing hub administrators
CREATE TABLE hub_admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hub_id UUID REFERENCES hubs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(hub_id, user_id)
);

-- Create hub_resources table for linking resources to hubs
CREATE TABLE hub_resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hub_id UUID REFERENCES hubs(id) ON DELETE CASCADE,
  resource_id UUID REFERENCES resources(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(hub_id, resource_id)
);

-- Add indexes for better query performance
CREATE INDEX idx_hub_admins_user_id ON hub_admins(user_id);
CREATE INDEX idx_hub_resources_hub_id ON hub_resources(hub_id);
CREATE INDEX idx_hub_resources_resource_id ON hub_resources(resource_id);

-- Add RLS policies
ALTER TABLE hubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE hub_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE hub_resources ENABLE ROW LEVEL SECURITY;

-- Policies for hubs
CREATE POLICY "Hubs are viewable by everyone"
  ON hubs FOR SELECT
  USING (true);

CREATE POLICY "Hubs are insertable by authenticated users"
  ON hubs FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Hubs are updatable by hub admins"
  ON hubs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM hub_admins
      WHERE hub_admins.hub_id = hubs.id
      AND hub_admins.user_id = auth.uid()
    )
  );

-- Policies for hub_admins
CREATE POLICY "Hub admins are viewable by everyone"
  ON hub_admins FOR SELECT
  USING (true);

CREATE POLICY "Hub admins are manageable by hub admins"
  ON hub_admins FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM hub_admins
      WHERE hub_admins.hub_id = hub_admins.hub_id
      AND hub_admins.user_id = auth.uid()
    )
  );

-- Policies for hub_resources
CREATE POLICY "Hub resources are viewable by everyone"
  ON hub_resources FOR SELECT
  USING (true);

CREATE POLICY "Hub resources are manageable by hub admins"
  ON hub_resources FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM hub_admins
      WHERE hub_admins.hub_id = hub_resources.hub_id
      AND hub_admins.user_id = auth.uid()
    )
  ); 