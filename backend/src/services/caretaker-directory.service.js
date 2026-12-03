import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/app-error.js';
import { getCaretakerPackageId } from '../utils/caretaker-package.js';

const weekdays = [
  ['MONDAY', 'Mon'],
  ['TUESDAY', 'Tue'],
  ['WEDNESDAY', 'Wed'],
  ['THURSDAY', 'Thu'],
  ['FRIDAY', 'Fri'],
  ['SATURDAY', 'Sat'],
  ['SUNDAY', 'Sun'],
];

const verificationLabels = {
  GOVERNMENT_ID: 'Government ID Verified',
  BACKGROUND_CHECK: 'Background Check Verified',
  CERTIFICATION: 'Certification Verified',
  OTHER: 'Supporting Document Verified',
};

function timeParts(date) {
  return date.toISOString().slice(11, 16).split(':').map(Number);
}

function displayTime(date) {
  const [hours, minutes] = timeParts(date);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}

function getWeeklyAvailability(records) {
  return weekdays.map(([weekday, day]) => ({
    day,
    slots: records
      .filter((record) => record.weekday === weekday)
      .map(
        (record) =>
          `${displayTime(record.startTime)} - ${displayTime(record.endTime)}`,
      ),
  }));
}

function getAvailabilityLabel(records) {
  if (records.length === 0) {
    return 'Flexible';
  }

  const hasMorning = records.some(
    ({ startTime }) => timeParts(startTime)[0] < 12,
  );
  const hasEvening = records.some(
    ({ startTime }) => timeParts(startTime)[0] >= 17,
  );
  const hasWeekend = records.some(
    (record) => record.weekday === 'SATURDAY' || record.weekday === 'SUNDAY',
  );
  const activeDays = new Set(records.map((record) => record.weekday)).size;

  if (hasWeekend && hasEvening) {
    return 'Weekends & Evenings';
  }
  if (hasMorning && hasEvening) {
    return 'Morning & Evening';
  }
  if (hasEvening) {
    return 'Evening Visits';
  }
  if (activeDays >= 5) {
    return 'Full-Time';
  }
  return 'Flexible';
}

function getProfileLocation(profile) {
  return [profile.city, profile.country].filter(Boolean).join(', ');
}

function getPhotoUrl(photoKey) {
  return photoKey
    ? `/uploads/caretaker-photos/${encodeURIComponent(photoKey)}`
    : null;
}

function buildFilters(query) {
  const filters = [
    Prisma.sql`cp."verificationStatus" = 'VERIFIED'`,
    Prisma.sql`u."isActive" = TRUE`,
    Prisma.sql`cp."startingPrice" IS NOT NULL`,
    Prisma.sql`cp."monthlyPrices" IS NOT NULL`,
  ];

  if (query.search) {
    const searchTerm = `%${query.search}%`;
    filters.push(Prisma.sql`(
      concat_ws(
        ' ',
        u."name",
        cp."headline",
        cp."bio",
        cp."city",
        cp."country",
        cp."neighborhood"
      ) ILIKE ${searchTerm}
      OR EXISTS (
        SELECT 1
        FROM unnest(cp."languages") AS matched_language(value)
        WHERE value ILIKE ${searchTerm}
      )
      OR EXISTS (
        SELECT 1
        FROM unnest(cp."skills") AS matched_skill(value)
        WHERE value ILIKE ${searchTerm}
      )
    )`);
  }

  if (query.location) {
    filters.push(
      Prisma.sql`concat_ws(
        ' ',
        cp."city",
        cp."country",
        cp."neighborhood"
      ) ILIKE ${`%${query.location}%`}`,
    );
  }
  if (query.language) {
    filters.push(Prisma.sql`EXISTS (
      SELECT 1
      FROM unnest(cp."languages") AS matched_language(value)
      WHERE lower(value) = lower(${query.language})
    )`);
  }
  if (query.availability) {
    const hasMorning = Prisma.sql`EXISTS (
      SELECT 1 FROM "availability" AS a
      WHERE a."caretakerProfileId" = cp."id"
        AND a."isActive" = TRUE
        AND a."startTime" < TIME '12:00'
    )`;
    const hasEvening = Prisma.sql`EXISTS (
      SELECT 1 FROM "availability" AS a
      WHERE a."caretakerProfileId" = cp."id"
        AND a."isActive" = TRUE
        AND a."startTime" >= TIME '17:00'
    )`;
    const hasWeekend = Prisma.sql`EXISTS (
      SELECT 1 FROM "availability" AS a
      WHERE a."caretakerProfileId" = cp."id"
        AND a."isActive" = TRUE
        AND a."weekday" IN ('SATURDAY', 'SUNDAY')
    )`;

    if (query.availability === 'Weekends & Evenings') {
      filters.push(Prisma.sql`${hasWeekend} AND ${hasEvening}`);
    } else if (query.availability === 'Morning & Evening') {
      filters.push(
        Prisma.sql`${hasMorning} AND ${hasEvening} AND NOT ${hasWeekend}`,
      );
    } else if (query.availability === 'Evening Visits') {
      filters.push(
        Prisma.sql`${hasEvening} AND NOT ${hasWeekend} AND NOT ${hasMorning}`,
      );
    } else {
      filters.push(Prisma.sql`
        NOT ${hasMorning}
        AND NOT ${hasEvening}
        AND (
          SELECT COUNT(DISTINCT a."weekday")
          FROM "availability" AS a
          WHERE a."caretakerProfileId" = cp."id"
            AND a."isActive" = TRUE
        ) >= 5
      `);
    }
  }
  if (query.minBudget !== undefined) {
    filters.push(
      Prisma.sql`cp."startingPrice" >= ${String(query.minBudget)}::numeric`,
    );
  }
  if (typeof query.budget === 'number') {
    filters.push(
      Prisma.sql`cp."startingPrice" <= ${String(query.budget)}::numeric`,
    );
  } else if (query.budget === 'under-2500') {
    filters.push(Prisma.sql`cp."startingPrice" < 2500`);
  } else if (query.budget === '2500-3500') {
    filters.push(
      Prisma.sql`cp."startingPrice" >= 2500 AND cp."startingPrice" <= 3500`,
    );
  } else if (query.budget === 'over-3500') {
    filters.push(Prisma.sql`cp."startingPrice" > 3500`);
  }
  if (query.maxBudget !== undefined) {
    filters.push(
      Prisma.sql`cp."startingPrice" <= ${String(query.maxBudget)}::numeric`,
    );
  }
  if (query.experience !== undefined) {
    filters.push(
      Prisma.sql`cp."experienceYears" >= ${query.experience}`,
    );
  }
  if (query.minExperience !== undefined) {
    filters.push(
      Prisma.sql`cp."experienceYears" >= ${query.minExperience}`,
    );
  }
  if (query.maxExperience !== undefined) {
    filters.push(
      Prisma.sql`cp."experienceYears" <= ${query.maxExperience}`,
    );
  }
  if (query.rating !== undefined) {
    filters.push(
      Prisma.sql`COALESCE(rating_summary.average_rating, 0) >= ${String(query.rating)}::numeric`,
    );
  }
  if (query.minRating !== undefined) {
    filters.push(
      Prisma.sql`COALESCE(rating_summary.average_rating, 0) >= ${String(query.minRating)}::numeric`,
    );
  }

  return Prisma.join(filters, ' AND ');
}

function sortExpression(sort) {
  const expressions = {
    recommended: Prisma.sql`rating DESC, review_count DESC, cp."startingPrice" ASC, cp."createdAt" DESC, cp."id" ASC`,
    'rating-desc': Prisma.sql`rating DESC, review_count DESC, cp."createdAt" DESC, cp."id" ASC`,
    'price-asc': Prisma.sql`cp."startingPrice" ASC, rating DESC, cp."id" ASC`,
    'price-desc': Prisma.sql`cp."startingPrice" DESC, rating DESC, cp."id" ASC`,
    'exp-desc': Prisma.sql`cp."experienceYears" DESC, rating DESC, cp."id" ASC`,
  };
  return expressions[sort] ?? expressions.recommended;
}

function publicListingSelect(profileIds) {
  return prisma.caretakerProfile.findMany({
    where: {
      id: { in: profileIds },
      verificationStatus: 'VERIFIED',
      user: { is: { isActive: true } },
    },
    select: {
      id: true,
      photoKey: true,
      headline: true,
      city: true,
      country: true,
      neighborhood: true,
      experienceYears: true,
      languages: true,
      startingPrice: true,
      user: { select: { name: true } },
      availability: {
        where: { isActive: true },
        select: { weekday: true, startTime: true, endTime: true },
      },
    },
  });
}

export async function listPublicCaretakers(query) {
  const fromWhere = Prisma.sql`
    FROM "caretaker_profiles" AS cp
    INNER JOIN "users" AS u ON u."id" = cp."userId"
    LEFT JOIN LATERAL (
      SELECT
        AVG(review."rating")::numeric(4, 2) AS average_rating,
        COUNT(*)::int AS review_count
      FROM "reviews" AS review
      WHERE review."caretakerProfileId" = cp."id"
        AND review."isVisible" = TRUE
    ) AS rating_summary ON TRUE
    WHERE ${buildFilters(query)}
  `;
  const offset = (query.page - 1) * query.pageSize;
  const [rows, countRows] = await Promise.all([
    prisma.$queryRaw(Prisma.sql`
      SELECT
        cp."id" AS id,
        COALESCE(rating_summary.average_rating, 0)::numeric(4, 1) AS rating,
        rating_summary.review_count AS review_count
      ${fromWhere}
      ORDER BY ${sortExpression(query.sort)}
      LIMIT ${query.pageSize}
      OFFSET ${offset}
    `),
    prisma.$queryRaw(Prisma.sql`
      SELECT COUNT(*)::int AS total_count
      ${fromWhere}
    `),
  ]);
  const total = countRows[0]?.total_count ?? 0;
  if (rows.length === 0) {
    return {
      caretakers: [],
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  const profiles = await publicListingSelect(rows.map((row) => row.id));
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
  const ratingsById = new Map(rows.map((row) => [row.id, row]));

  const caretakers = rows.flatMap((row) => {
    const profile = profileById.get(row.id);
    if (!profile) {
      return [];
    }

    return [
      {
        id: profile.id,
        name: profile.user.name,
        photo: getPhotoUrl(profile.photoKey),
        location: getProfileLocation(profile),
        neighborhood: profile.neighborhood ?? profile.city,
        languages: profile.languages,
        experienceYears: profile.experienceYears,
        rating: Number(ratingsById.get(profile.id)?.rating ?? 0),
        reviewCount: Number(ratingsById.get(profile.id)?.review_count ?? 0),
        verified: true,
        availability: getAvailabilityLabel(profile.availability),
        startingPrice: Number(profile.startingPrice),
        headline: profile.headline ?? '',
      },
    ];
  });

  return {
    caretakers,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

function buildPackages(profile) {
  if (!Array.isArray(profile.monthlyPrices)) {
    return [];
  }

  return profile.monthlyPrices.map((monthlyPrice, index) => ({
    id: getCaretakerPackageId(profile.id, index),
    name: monthlyPrice.name,
    price: Number(monthlyPrice.monthlyPrice),
    period: '/month',
    features: Array.isArray(monthlyPrice.features) ? monthlyPrice.features : [],
    ...(monthlyPrice.popular !== undefined && {
      popular: monthlyPrice.popular,
    }),
  }));
}

function publicReview(review) {
  return {
    id: review.id,
    author: review.student.user.name,
    role: 'Student',
    date: review.createdAt.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
    rating: review.rating,
    comment: review.comment ?? '',
  };
}

export async function getPublicCaretaker(caretakerId) {
  const [profile, reviewSummary] = await Promise.all([
    prisma.caretakerProfile.findFirst({
      where: {
        id: caretakerId,
        verificationStatus: 'VERIFIED',
        user: { is: { isActive: true } },
      },
      select: {
        id: true,
        photoKey: true,
        headline: true,
        bio: true,
        city: true,
        country: true,
        neighborhood: true,
        experienceYears: true,
        languages: true,
        skills: true,
        qualifications: true,
        monthlyPrices: true,
        startingPrice: true,
        user: { select: { name: true } },
        documents: {
          where: { status: 'VERIFIED' },
          select: { type: true },
        },
        availability: {
          where: { isActive: true },
          orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }],
          select: {
            weekday: true,
            startTime: true,
            endTime: true,
          },
        },
        reviews: {
          where: { isVisible: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            student: {
              select: { user: { select: { name: true } } },
            },
          },
        },
      },
    }),
    prisma.review.aggregate({
      where: { caretakerProfileId: caretakerId, isVisible: true },
      _avg: { rating: true },
      _count: { _all: true },
    }),
  ]);

  const packages = profile ? buildPackages(profile) : [];
  if (!profile || packages.length === 0 || profile.startingPrice === null) {
    throw new AppError('Caretaker profile not found.', 404);
  }

  const weeklyAvailability = getWeeklyAvailability(profile.availability);
  const location = getProfileLocation(profile);

  return {
    id: profile.id,
    name: profile.user.name,
    photo: getPhotoUrl(profile.photoKey),
    location,
    neighborhood: profile.neighborhood ?? profile.city,
    languages: profile.languages,
    experienceYears: profile.experienceYears,
    rating: Number(reviewSummary._avg.rating ?? 0),
    reviewCount: reviewSummary._count._all,
    verified: true,
    verificationDetails: [
      ...new Set(
        profile.documents.map(({ type }) => verificationLabels[type]),
      ),
    ],
    availability: getAvailabilityLabel(profile.availability),
    startingPrice: Number(profile.startingPrice),
    headline: profile.headline ?? '',
    introduction: profile.bio ?? '',
    qualifications: profile.qualifications,
    services: profile.skills,
    packages,
    weeklyAvailability,
    reviews: profile.reviews.map(publicReview),
  };
}
