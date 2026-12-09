import type { RecommendationRepository } from "../application/ports/recommendation";
import type { User } from "../domain/entities/user";

export class GetRecommendationsGivenByPersonUseCase {
  constructor(
    private readonly recommendationRepository: RecommendationRepository,
  ) {}

  async execute(personId: User["id"]) {
    return await this.recommendationRepository.findGivenByPersonId(personId);
  }
}
