import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { SeedModule } from './seed/seed.module';
import { AuthModule } from './modules/auth/auth.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { LanguagesModule } from './modules/languages/languages.module';
import { DictionariesModule } from './modules/dictionaries/dictionaries.module';
import { PartsOfSpeechModule } from './modules/parts-of-speech/parts-of-speech.module';
import { PropertyCategoriesModule } from './modules/property-categories/property-categories.module';
import { PropertiesModule } from './modules/properties/properties.module';
import { WordsModule } from './modules/words/words.module';
import { MeaningsModule } from './modules/meanings/meanings.module';
import { ExamplesModule } from './modules/examples/examples.module';
import { PronunciationCategoriesModule } from './modules/pronunciation-categories/pronunciation-categories.module';
import { PronunciationsModule } from './modules/pronunciations/pronunciations.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    SeedModule,
    AuthModule,
    RolesModule,
    PermissionsModule,
    LanguagesModule,
    DictionariesModule,
    PartsOfSpeechModule,
    PropertyCategoriesModule,
    PropertiesModule,
    WordsModule,
    MeaningsModule,
    ExamplesModule,
    PronunciationCategoriesModule,
    PronunciationsModule,
  ],
})
export class AppModule {}