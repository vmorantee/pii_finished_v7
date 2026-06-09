import { UserRole, UserStatus } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';
import { signToken } from '../../utils/jwt.js';
import { comparePassword, hashPassword } from '../../utils/password.js';

type RegisterInput = {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  companyName?: string;
  industry?: string;
};

function publicUser(user: { 
  id: string; 
  email: string; 
  name: string; 
  role: UserRole; 
  status: UserStatus;
  applicantProfile?: { id: string } | null;
  companyProfile?: { id: string } | null;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    status: user.status,
    applicantProfileId: user.applicantProfile?.id,
    companyProfileId: user.companyProfile?.id,
  };
}

export async function register(input: RegisterInput) {
  if (!input.email || !input.password || !input.name || !input.role) {
    throw new HttpError(400, 'Missing required fields');
  }

  if (!Object.values(UserRole).includes(input.role) || input.role === UserRole.ADMIN) {
    throw new HttpError(400, 'Invalid role');
  }

  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (existing) {
    throw new HttpError(409, 'Email already exists');
  }

  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      name: input.name,
      role: input.role,
      passwordHash: await hashPassword(input.password),
      applicantProfile: input.role === UserRole.APPLICANT
        ? { create: { education: '', externalProjects: [] } }
        : undefined,
      companyProfile: input.role === UserRole.COMPANY
        ? {
          create: {
            companyName: input.companyName || input.name,
            industry: input.industry || 'Technology',
            description: '',
          },
        }
        : undefined,
    },
    include: {
      applicantProfile: { select: { id: true } },
      companyProfile: { select: { id: true } },
    }
  });

  const userDto = publicUser(user);

  return {
    user: userDto,
    token: signToken(userDto),
  };
}

export async function login(email: string, password: string) {
  let user;
  try {
    const whereArg = { email: email.toLowerCase() };
    user = await prisma.user.findUnique({ 
      where: whereArg,
      include: {
        applicantProfile: { select: { id: true } },
        companyProfile: { select: { id: true } },
      }
    });
  } catch (err) {
    console.error('Prisma findUnique error in login', { email }, err);
    throw err;
  }

  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid credentials');
  }

  if (user.status === UserStatus.TERMINATED) {
    throw new HttpError(403, 'Account terminated');
  }

  const userDto = publicUser(user);

  return {
    user: userDto,
    token: signToken(userDto),
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      applicantProfile: true,
      companyProfile: true,
    },
  });

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  return {
    ...publicUser(user),
    applicantProfile: user.applicantProfile,
    companyProfile: user.companyProfile,
  };
}
