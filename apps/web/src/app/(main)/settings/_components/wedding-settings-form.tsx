'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  FormProvider,
  useForm,
  useFormContext,
  useFormState,
} from 'react-hook-form';

import type { WeddingSettings } from '@repo/api/wedding/settings/types';
import type {
  UpdateWeddingSettingsFormInput,
  UpdateWeddingSettingsInput,
} from '@repo/validator/wedding/settings';
import { Alert, AlertDescription } from '@repo/ui/components/alert';
import { Button } from '@repo/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field';
import { Input } from '@repo/ui/components/input';
import { updateWeddingSettingsSchema } from '@repo/validator/wedding/settings';

import { weddingSettingsApi } from '~/api/client/settings';
import { getApiErrorMessage } from '~/api/error';

export function WeddingSettingsForm({
  settings,
}: {
  settings: WeddingSettings;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const form = useForm<
    UpdateWeddingSettingsFormInput,
    unknown,
    UpdateWeddingSettingsInput
  >({
    resolver: zodResolver(updateWeddingSettingsSchema),
    defaultValues: getFormValues(settings),
  });

  function onSubmit(input: UpdateWeddingSettingsInput) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await weddingSettingsApi.updateSettings(input);
        form.reset(getFormValues(result.data));
        setMessage({ text: 'Wedding 설정을 저장했습니다.', error: false });
        router.refresh();
      } catch (error) {
        setMessage({
          text: await getApiErrorMessage(
            error,
            'Wedding 설정을 저장하지 못했습니다.',
          ),
          error: true,
        });
      }
    });
  }

  return (
    <Card data-slot="wedding-settings-form">
      <CardHeader>
        <CardTitle>Wedding 설정</CardTitle>
        <CardDescription>
          결혼일과 목표 예산을 저장하면 결혼 준비 현황에 반영됩니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-6"
          >
            <FieldGroup>
              <SettingsField
                name="weddingDate"
                label="결혼일"
                type="date"
                disabled={pending}
              />
              <SettingsField
                name="venue"
                label="예식장"
                type="text"
                disabled={pending}
              />
              <SettingsField
                name="targetBudget"
                label="목표 예산 (원)"
                type="number"
                disabled={pending}
              />
            </FieldGroup>
            {message ? (
              <Alert
                variant={message.error ? 'destructive' : 'default'}
                role={message.error ? 'alert' : 'status'}
              >
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            ) : null}
            <SettingsSubmit pending={pending} />
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}

function SettingsField({
  name,
  label,
  type,
  disabled,
}: {
  name: keyof UpdateWeddingSettingsFormInput;
  label: string;
  type: 'date' | 'text' | 'number';
  disabled: boolean;
}) {
  const { register, control } =
    useFormContext<UpdateWeddingSettingsFormInput>();
  const { errors } = useFormState({ control, name, exact: true });
  const id = `wedding-settings-${name}`;
  return (
    <Field
      data-slot="wedding-settings-field"
      data-invalid={Boolean(errors[name])}
      data-disabled={disabled}
    >
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type={type}
        {...register(name)}
        disabled={disabled}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={`${id}-description ${id}-error`}
        min={type === 'number' ? 1 : undefined}
        step={type === 'number' ? 1 : undefined}
        maxLength={type === 'text' ? 100 : undefined}
      />
      <FieldDescription id={`${id}-description`}>
        {name === 'targetBudget'
          ? '전체 결혼 비용의 목표 금액입니다. 비워두면 예산 비교를 표시하지 않습니다.'
          : '아직 정하지 않았다면 비워두세요. 저장된 값을 지우고 다시 저장할 수도 있습니다.'}
      </FieldDescription>
      <FieldError id={`${id}-error`} errors={[errors[name]]} />
    </Field>
  );
}

function SettingsSubmit({ pending }: { pending: boolean }) {
  const { control } = useFormContext<UpdateWeddingSettingsFormInput>();
  const { isDirty } = useFormState({ control });
  return (
    <Button
      data-slot="wedding-settings-submit"
      type="submit"
      disabled={pending || !isDirty}
      className="self-start"
    >
      {pending ? '저장 중...' : '설정 저장'}
    </Button>
  );
}

function getFormValues(
  settings: WeddingSettings,
): UpdateWeddingSettingsFormInput {
  return {
    weddingDate: settings.weddingDate ?? '',
    venue: settings.venue ?? '',
    targetBudget: settings.targetBudget ?? '',
  };
}
