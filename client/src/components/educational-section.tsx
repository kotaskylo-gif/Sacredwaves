import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { Teaching } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

export function EducationalSection() {
  const { data: teachings, isLoading } = useQuery<Teaching[]>({
    queryKey: ["/api/teachings"],
  });

  if (isLoading) {
    return (
      <section id="teachings" className="py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-12 w-80 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <div className="max-w-4xl mx-auto space-y-8">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const groupedTeachings = teachings?.reduce((acc, teaching) => {
    if (!acc[teaching.category]) {
      acc[teaching.category] = [];
    }
    acc[teaching.category].push(teaching);
    return acc;
  }, {} as Record<string, Teaching[]>);

  return (
    <section id="teachings" className="py-16 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold mb-4">
            Ancient Phonological Teachings
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover the profound wisdom and spiritual significance of sacred sounds
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-12">
          {groupedTeachings && Object.entries(groupedTeachings).map(([category, categoryTeachings], idx) => (
            <div key={category}>
              {idx > 0 && <Separator className="my-12" />}
              
              <div className="mb-8">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold mb-2" data-testid={`text-category-${category}`}>
                  {category}
                </h3>
              </div>

              <div className="space-y-6">
                {categoryTeachings
                  .sort((a, b) => a.order - b.order)
                  .map((teaching, teachingIdx) => (
                    <Card
                      key={teaching.id}
                      className={teachingIdx % 2 === 0 ? "" : ""}
                      data-testid={`card-teaching-${teaching.id}`}
                    >
                      <CardHeader>
                        <CardTitle className="font-display text-xl sm:text-2xl" data-testid={`text-teaching-title-${teaching.id}`}>
                          {teaching.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <CardDescription className="text-base leading-relaxed whitespace-pre-line" data-testid={`text-teaching-content-${teaching.id}`}>
                          {teaching.content}
                        </CardDescription>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
