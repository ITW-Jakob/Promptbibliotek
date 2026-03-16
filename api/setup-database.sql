-- Kjør dette skriptet i Azure Portal → SQL Database → Query Editor
-- eller via Azure Data Studio / SQL Server Management Studio

-- 1. Opprett tabellen
CREATE TABLE PromptData (
  id INT NOT NULL DEFAULT 1,
  data NVARCHAR(MAX) NOT NULL,
  updatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT PK_PromptData PRIMARY KEY (id),
  CONSTRAINT CK_SingleRow CHECK (id = 1),
  CONSTRAINT CK_ValidJson CHECK (ISJSON(data) = 1)
);

-- 2. Sett inn tom v3-struktur som startdata
INSERT INTO PromptData (id, data)
VALUES (1, '{"version":3,"tags":[],"deler":[],"kurser":[]}');
