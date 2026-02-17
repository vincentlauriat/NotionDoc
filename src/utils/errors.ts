export class NotionDocError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotionDocError';
  }
}

export class AuthenticationError extends NotionDocError {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class SyncError extends NotionDocError {
  public readonly filePath: string;

  constructor(filePath: string, message: string) {
    super(`[${filePath}] ${message}`);
    this.name = 'SyncError';
    this.filePath = filePath;
  }
}

export class ConfigError extends NotionDocError {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}
