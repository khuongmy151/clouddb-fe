export interface TypeDatabase {
  id: number;
  name: string;
  port: number;
  isActive: boolean;
  dbCount: number;
  createdAt: string;
}

export interface DatabaseVersion {
  id: number;
  idTypeDB: number;
  versionDatabase: string;
  isActive: boolean;
  createdAt: string;
}

export interface OptionDatabase {
  id: number;
  idTypeDB: number;
  name: string;
  cpu: number;
  ram: number;
  storage: number;
  isActive: boolean;
  createdAt: string;
}

export type TypeDatabasePayload = {
  name: string;
  port: number;
};

export type VersionPayload = {
  idTypeDB: number;
  versionDatabase: string;
};

export type OptionDatabasePayload = {
  idTypeDB: number;
  name: string;
  cpu: number;
  ram: number;
  storage: number;
};