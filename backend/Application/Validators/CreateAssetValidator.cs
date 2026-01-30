using Application.DTOs;
using FluentValidation;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Validators
{
    public class CreateAssetValidator : AbstractValidator<CreateAssetDto>
    {
        public CreateAssetValidator()
        {
            RuleFor(x => x.Symbol).NotEmpty().MaximumLength(10).WithMessage("Sembol boş olamaz ve 10 karakteri geçemez.");
            RuleFor(x => x.Quantity).GreaterThan(0).WithMessage("Miktar 0'dan büyük olmalıdır.");
            RuleFor(x => x.AverageCost).GreaterThan(0).WithMessage("Maliyet 0'dan büyük olmalıdır.");
        }
    }
}
