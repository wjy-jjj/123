/**
 * User 实体 - 用户
 */

export class User {
  #userId;
  #name;
  #createdAt;

  constructor({ userId, name }) {
    this.#userId = userId;
    this.#name = name;
    this.#createdAt = new Date();
  }

  // Getters
  get userId() { return this.#userId; }
  get name() { return this.#name; }
  get createdAt() { return this.#createdAt; }

  // 转换为对象（用于序列化）
  toJSON() {
    return {
      userId: this.#userId,
      name: this.#name,
      createdAt: this.#createdAt,
    };
  }
}