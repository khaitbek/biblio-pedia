import { DrizzleBookRepository } from "./infrastructure/api/db/book";
import { DrizzleRecommendationRepository } from "./infrastructure/api/db/recommendation";

import { AddNewAuthorUseCase } from "./core/use-cases/AddNewAuthor";
import { AddNewBooksUseCase } from "./core/use-cases/AddNewBook";
import { CreateCategoryUseCase } from "./core/use-cases/CreateCategory";
import { DeleteCategoryUseCase } from "./core/use-cases/DeleteCategory";
import { EditAuthorUseCase } from "./core/use-cases/EditAuthor";
import { EditBookUseCase } from "./core/use-cases/EditBook";
import { EditCategoryUseCase } from "./core/use-cases/EditCategory";
import { GetTopAuthors } from "./core/use-cases/GetTopAuthors";
import { GetTopBooks } from "./core/use-cases/GetTopBooks";
import { SignInUseCase } from "./core/use-cases/SignIn";
import { UploadAuthorImageUseCase } from "./core/use-cases/UploadAuthorImage";
import { UploadBookCoverUseCase } from "./core/use-cases/UploadBookCover";
import { UploadNewImageUseCase } from "./core/use-cases/UploadNewImage";
import { BetterAuthRepository } from "./infrastructure/api/better-auth/auth";
import { BetterAuthSessionAdapter } from "./infrastructure/api/better-auth/session";
import { StaffSessionAdapter } from "./infrastructure/api/better-auth/staff-session";
import { AdminSessionAdapter } from "./infrastructure/api/better-auth/admin-session";
import { EditUserUseCase } from "./core/use-cases/EditUser";
import { DeleteUserUseCase } from "./core/use-cases/DeleteUser";
import { DrizzleCategoryRepository } from "./infrastructure/api/db/category";
import {
  DrizzleAuthorRepository,
  DrizzleUserRepository,
} from "./infrastructure/api/db/user";
import { ImageKitImageUploadService } from "./infrastructure/image-upload/imagekit-io";
import { GetAllBooksUseCase } from "./core/use-cases/GetAllBooks";
import { SearchAuthorByNameUseCase } from "./core/use-cases/SearchAuthorsByName";
import { GetAllRecommendationsUseCase } from "./core/use-cases/GetAllRecommendations";
import { AddRecommendationUseCase } from "./core/use-cases/AddRecommendation";
import { AddNewUserUseCase } from "./core/use-cases/AddNewUser";
import { SearchUsersByNameUseCase } from "./core/use-cases/SearchUsersByName";
import type { AuthorUser, User } from "./core/domain/entities/user";
import { GetAllInfluencersUseCase } from "./core/use-cases/GetAllInfluencers";
import { DrizzleInfluencerRepository } from "./infrastructure/api/db/influencer";
import { UploadUserImageUseCase } from "./core/use-cases/UploadUserImage";
import { GetBookRecommendationsUseCase } from "./core/use-cases/GetBookRecommendations";
import { GetPersonProfileUseCase } from "./core/use-cases/GetPersonProfile";
import { GetRecommendationsGivenByPersonUseCase } from "./core/use-cases/GetRecommendationsGivenByPerson";
import { GetRecommendationsReceivedByPersonUseCase } from "./core/use-cases/GetRecommendationsReceivedByPerson";
import { GetBooksByAuthorUseCase } from "./core/use-cases/GetBooksByAuthor";
import { SearchPeopleUseCase } from "./core/use-cases/SearchPeople";
import { SearchBooksUseCase } from "./core/use-cases/SearchBooks";
import { ListCategoriesUseCase } from "./core/use-cases/ListCategories";
import { DrizzleLibraryRepository } from "./infrastructure/api/db/library";
import { AddToLibraryUseCase } from "./core/use-cases/AddToLibrary";
import { RemoveFromLibraryUseCase } from "./core/use-cases/RemoveFromLibrary";
import { SetReadingStatusUseCase } from "./core/use-cases/SetReadingStatus";
import { GetReaderCountsUseCase } from "./core/use-cases/GetReaderCounts";
import { GetMyLibraryUseCase } from "./core/use-cases/GetMyLibrary";
import { DrizzleUserProfileRepository } from "./infrastructure/api/db/user-profile";
import { GetMyProfileUseCase } from "./core/use-cases/GetMyProfile";
import { GetSharedProfileUseCase } from "./core/use-cases/GetSharedProfile";
import { UpdateMyProfileUseCase } from "./core/use-cases/UpdateMyProfile";
import { SetProfileVisibilityUseCase } from "./core/use-cases/SetProfileVisibility";
import { DrizzleReviewRepository } from "./infrastructure/api/db/review";
import { GetReviewsUseCase } from "./core/use-cases/GetReviews";
import { SaveReviewUseCase } from "./core/use-cases/SaveReview";
import { DeleteReviewUseCase } from "./core/use-cases/DeleteReview";

// Initialize repositories
export const bookRepository = new DrizzleBookRepository();
export const userRepository = new DrizzleUserRepository<User>();
export const recommendationRepository = new DrizzleRecommendationRepository();
export const authRepository = new BetterAuthRepository();
export const categoryRepository = new DrizzleCategoryRepository();
export const authorRepository = new DrizzleAuthorRepository<AuthorUser>();
export const influencerRepository = new DrizzleInfluencerRepository();
export const libraryRepository = new DrizzleLibraryRepository();

// initialize adapters
export const sessionAdapter = new BetterAuthSessionAdapter(userRepository);
/** Admin/editor sessions only: guards everything that changes the catalogue. */
export const staffSessionAdapter = new StaffSessionAdapter(sessionAdapter);
export const adminSessionAdapter = new AdminSessionAdapter(sessionAdapter);

// initialize third-party services
export const imageUploadService = new ImageKitImageUploadService();

// Initialize use cases
export const uploadNewImageUseCase = new UploadNewImageUseCase(
  imageUploadService,
);
export const getAllBooksUseCase = new GetAllBooksUseCase(bookRepository);
export const getBookRecommendationsUseCase = new GetBookRecommendationsUseCase(
  recommendationRepository,
);
export const getTopBooksUseCase = new GetTopBooks(bookRepository);
export const addNewBookUseCase = new AddNewBooksUseCase(
  bookRepository,
  staffSessionAdapter,
  uploadNewImageUseCase,
);
export const addNewAuthorUseCase = new AddNewAuthorUseCase(
  authorRepository,
  staffSessionAdapter,
);
export const addNewUserUseCase = new AddNewUserUseCase(
  userRepository,
  staffSessionAdapter,
);
export const editUserUseCase = new EditUserUseCase(
  userRepository,
  adminSessionAdapter,
);
export const deleteUserUseCase = new DeleteUserUseCase(
  userRepository,
  adminSessionAdapter,
);
export const uploadUserImageUseCase = new UploadUserImageUseCase(
  userRepository,
  imageUploadService,
);
export const createCategoryUseCase = new CreateCategoryUseCase(
  categoryRepository,
  staffSessionAdapter,
);
export const editCategoryUseCase = new EditCategoryUseCase(
  categoryRepository,
  staffSessionAdapter,
);
export const editAuthorUseCase = new EditAuthorUseCase(
  authorRepository,
  staffSessionAdapter,
);
export const editBookUseCase = new EditBookUseCase(
  bookRepository,
  staffSessionAdapter,
);
export const deleteCategoryUseCase = new DeleteCategoryUseCase(
  categoryRepository,
  staffSessionAdapter,
);
export const searchAuthorsByNameUseCase = new SearchAuthorByNameUseCase(
  authorRepository,
);
export const searchUsersByNameUseCase = new SearchUsersByNameUseCase(
  userRepository,
);
export const getTopAuthorsUseCase = new GetTopAuthors(authorRepository);
export const signInUseCase = new SignInUseCase(authRepository);
export const uploadBookCoverUseCase = new UploadBookCoverUseCase(
  bookRepository,
  imageUploadService,
);
export const uploadAuthorImageUseCase = new UploadAuthorImageUseCase(
  authorRepository,
  imageUploadService,
);
export const getAllRecommendationsUseCase = new GetAllRecommendationsUseCase(
  recommendationRepository,
);
export const addRecommendationUseCase = new AddRecommendationUseCase(
  recommendationRepository,
);
export const getAllInfluencersUseCase = new GetAllInfluencersUseCase(
  influencerRepository,
);
export const getPersonProfileUseCase = new GetPersonProfileUseCase(
  userRepository,
);
export const getRecommendationsGivenByPersonUseCase =
  new GetRecommendationsGivenByPersonUseCase(recommendationRepository);
export const getRecommendationsReceivedByPersonUseCase =
  new GetRecommendationsReceivedByPersonUseCase(recommendationRepository);
export const getBooksByAuthorUseCase = new GetBooksByAuthorUseCase(
  bookRepository,
);
export const searchPeopleUseCase = new SearchPeopleUseCase(userRepository);
export const searchBooksUseCase = new SearchBooksUseCase(bookRepository);
export const listCategoriesUseCase = new ListCategoriesUseCase(
  categoryRepository,
);
export const addToLibraryUseCase = new AddToLibraryUseCase(
  libraryRepository,
  sessionAdapter,
  bookRepository,
  userRepository,
);
export const removeFromLibraryUseCase = new RemoveFromLibraryUseCase(
  libraryRepository,
  sessionAdapter,
);
export const setReadingStatusUseCase = new SetReadingStatusUseCase(
  libraryRepository,
  sessionAdapter,
);
export const getReaderCountsUseCase = new GetReaderCountsUseCase(
  libraryRepository,
);
export const getMyLibraryUseCase = new GetMyLibraryUseCase(
  libraryRepository,
  sessionAdapter,
);
export const userProfileRepository = new DrizzleUserProfileRepository();
export const getMyProfileUseCase = new GetMyProfileUseCase(
  userProfileRepository,
  sessionAdapter,
);
export const getSharedProfileUseCase = new GetSharedProfileUseCase(
  userProfileRepository,
  libraryRepository,
  sessionAdapter,
);
export const updateMyProfileUseCase = new UpdateMyProfileUseCase(
  userProfileRepository,
  sessionAdapter,
  uploadUserImageUseCase,
);
export const setProfileVisibilityUseCase = new SetProfileVisibilityUseCase(
  userProfileRepository,
  sessionAdapter,
);
export const reviewRepository = new DrizzleReviewRepository();
export const getReviewsUseCase = new GetReviewsUseCase(reviewRepository);
export const saveReviewUseCase = new SaveReviewUseCase(
  reviewRepository,
  sessionAdapter,
  bookRepository,
  userRepository,
);
export const deleteReviewUseCase = new DeleteReviewUseCase(
  reviewRepository,
  sessionAdapter,
);
